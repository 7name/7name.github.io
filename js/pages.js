/* ===== 詳細ページの開閉と履歴 ===== */
var profileMore = document.getElementById('profile-more');
var galleryMore = document.getElementById('gallery-more');
var animMore = document.getElementById('anim-more');
var profileReturnFocus = profileMore;
var animReturnFocus = animMore;
var detailPages = {
  profile: { cls: 'profile-open', more: profileMore, back: '[data-profile-back]' },
  gallery: { cls: 'gallery-open', more: galleryMore, back: '[data-gallery-back]' },
  anim: { cls: 'anim-open', more: animMore, back: '[data-anim-back]' },
};
var currentPage = 'home';
var currentRoute = { page: 'home', hash: '' };
var savedHomeScrollY = { profile: 0, gallery: 0, anim: 0 };
function routeFromHash(hash) {
  if (hash === '#gallery' || hash === '#gallery-page') return { page: 'gallery', hash: '#gallery' };
  if (hash === '#profile' || hash === '#profile-page')
    return { page: 'profile', hash: '#profile-page' };
  if (hash === '#anim' || hash === '#anim-page') return { page: 'anim', hash: '#anim-page' };
  if (/^#[A-Za-z][\w-]*$/.test(hash || '') && document.querySelector(hash))
    return { page: 'home', hash: hash, section: hash.slice(1) };
  return { page: 'home', hash: '' };
}
function returnFocusFor(page) {
  if (page === 'profile') return profileReturnFocus;
  if (page === 'anim') return animReturnFocus;
  return galleryMore;
}
function applyRoute(route, opts) {
  opts = opts || {};
  var prevPage = currentPage;
  closeAllPopouts();
  if (typeof setMenu === 'function') setMenu(false);
  Object.keys(detailPages).forEach(function (key) {
    document.body.classList.toggle(detailPages[key].cls, key === route.page);
    detailPages[key].more.setAttribute('aria-expanded', key === route.page ? 'true' : 'false');
  });
  currentPage = route.page;
  currentRoute = route;
  if (route.page !== 'home') {
    if (prevPage === 'home') {
      if (opts.fromScrollY != null) savedHomeScrollY[route.page] = opts.fromScrollY;
    } else if (prevPage !== route.page) {
      savedHomeScrollY[route.page] = savedHomeScrollY[prevPage];
    }
    if (route.page === 'gallery' && !gpGrid.children.length) renderGallery();
    if (route.page === 'anim') warmPopImages();
    var dest = route.dest ? document.getElementById(route.dest) : null;
    if (dest) {
      scrollToSection(dest);
      var destHead = dest.querySelector('h3[tabindex]');
      if (destHead && !opts.initial) destHead.focus({ preventScroll: true });
    } else {
      instantScrollTo(route.scrollY || 0);
      if (!opts.initial)
        document.querySelector(detailPages[route.page].back).focus({ preventScroll: true });
    }
    return;
  }
  if (route.section && route.section !== 'top') {
    var target = document.getElementById(route.section);
    if (target) {
      if (opts.smooth) smoothScrollToSection(target);
      else if (route.scrollY != null && opts.fromPopstate) instantScrollTo(route.scrollY);
      else scrollToSection(target);
    }
  } else if (route.scrollY != null) {
    instantScrollTo(route.scrollY);
  } else {
    instantScrollTo(opts.returnScroll != null ? opts.returnScroll : 0);
  }
  if (opts.focusEl) opts.focusEl.focus({ preventScroll: true });
  else if (prevPage !== 'home' && !route.section && !opts.initial)
    returnFocusFor(prevPage).focus({ preventScroll: true });
}
function navigateRoute(route, opts) {
  opts = opts || {};
  var same =
    route.page === currentRoute.page &&
    route.hash === currentRoute.hash &&
    (route.dest || null) === (currentRoute.dest || null);
  var fromScrollY = window.scrollY;
  var prevPage = currentPage;
  closeAllPopouts();
  if (same) {
    /* ポップアウトを開いたまま同じページへ移動する場合は、ポップアウト用の
     履歴だけ外して、次に「戻る」を押したとき空振りしないようにする */
    try {
      if (history.state && history.state.popout) {
        var stripped = Object.assign({}, history.state);
        delete stripped.popout;
        history.replaceState(stripped, '');
      }
    } catch (e) {}
    cancelPendingWipeSwap();
    applyRoute(route, { fromScrollY: fromScrollY, smooth: opts.smooth });
    return;
  }
  try {
    if (history.state && history.state.page)
      history.replaceState(Object.assign({}, history.state, { scrollY: fromScrollY }), '');
    /* 「← トップへ戻る」（opts.replace）と、ポップアウトを開いたままの移動では
     履歴を増やさず置き換える（ポップアウト用の履歴もここで消費される） */
    var useReplace = opts.replace || (history.state && history.state.popout);
    history[useReplace ? 'replaceState' : 'pushState'](
      {
        page: route.page,
        hash: route.hash,
        section: route.section || null,
        dest: route.dest || null,
      },
      '',
      route.hash || '#top',
    );
  } catch (e) {}
  currentRoute = route;
  var apply = function () {
    applyRoute(route, {
      fromScrollY: fromScrollY,
      smooth: opts.smooth,
      returnScroll: opts.returnScroll,
      focusEl: opts.focusEl,
    });
  };
  if (route.page !== prevPage) pageWipe(apply);
  else {
    cancelPendingWipeSwap();
    apply();
  }
}
window.addEventListener('popstate', function (e) {
  /* ×・Esc・背景クリックで閉じたときに足した履歴を消費する history.back() の分 */
  if (typeof popoutSuppressPopstate !== 'undefined' && popoutSuppressPopstate) {
    popoutSuppressPopstate = false;
    return;
  }
  var statePopout = e.state && e.state.popout;
  if (typeof popoutHistoryId !== 'undefined' && popoutHistoryId && !statePopout) {
    /* ポップアウトを開いたまま「戻る」：ページはそのまま、ポップアウトだけ閉じる */
    var openId = popoutHistoryId;
    popoutHistoryId = null;
    if (openId === 'g-modal') closeGalleryModal();
    else closeNews();
    return;
  }
  if (statePopout && !isPopoutOpen(document.getElementById(statePopout))) {
    /* 閉じたポップアウトの履歴へ「進む」で入った場合は、再表示せず1つ戻る */
    popoutSuppressPopstate = true;
    var token = ++popoutSuppressToken;
    setTimeout(function () {
      if (popoutSuppressToken === token) popoutSuppressPopstate = false;
    }, 1000);
    try {
      history.back();
    } catch (err) {
      popoutSuppressPopstate = false;
    }
    return;
  }
  var route =
    e.state && e.state.page
      ? {
          page: e.state.page,
          hash: e.state.hash || '',
          section: e.state.section || null,
          dest: e.state.dest || null,
          scrollY: e.state.scrollY,
        }
      : routeFromHash(location.hash);
  var fromScrollY = window.scrollY;
  var prevPage = currentPage;
  closeAllPopouts();
  currentRoute = route;
  var apply = function () {
    applyRoute(route, { fromPopstate: true, fromScrollY: fromScrollY });
  };
  if (route.page !== prevPage) pageWipe(apply);
  else {
    cancelPendingWipeSwap();
    apply();
  }
});
var scrollSaveRaf = 0;
window.addEventListener(
  'scroll',
  function () {
    if (scrollSaveRaf) return;
    scrollSaveRaf = requestAnimationFrame(function () {
      scrollSaveRaf = 0;
      if (!history.state || !history.state.page) return;
      try {
        history.replaceState(
          Object.assign({}, history.state, { scrollY: window.scrollY }),
          '',
        );
      } catch (e) {}
    });
  },
  { passive: true },
);
function initRoute() {
  try {
    history.scrollRestoration = 'manual';
  } catch (e) {}
  var route = routeFromHash(location.hash);
  currentRoute = route;
  var state = {
    page: route.page,
    hash: route.hash,
    section: route.section || null,
    dest: null,
    scrollY: route.page === 'home' && !route.section ? window.scrollY : null,
  };
  try {
    if (route.hash && route.hash !== location.hash) history.replaceState(state, '', route.hash);
    else history.replaceState(state, '');
  } catch (e) {}
  if (route.page !== 'home' || route.section) applyRoute(route, { initial: true });
}
function openProfile(destId) {
  navigateRoute({
    page: 'profile',
    hash: '#profile-page',
    dest: typeof destId === 'string' ? destId : null,
  });
}
function openGallery() {
  navigateRoute({ page: 'gallery', hash: '#gallery' });
}
function openAnim() {
  navigateRoute({ page: 'anim', hash: '#anim-page' });
}
function closeDetailPage(page) {
  navigateRoute(
    { page: 'home', hash: '#top' },
    { replace: true, returnScroll: savedHomeScrollY[page], focusEl: returnFocusFor(page) },
  );
}
function closeProfile() {
  closeDetailPage('profile');
}
function closeGallery() {
  closeDetailPage('gallery');
}
function closeAnim() {
  closeDetailPage('anim');
}
profileMore.addEventListener('click', function () {
  profileReturnFocus = profileMore;
  openProfile();
});
galleryMore.addEventListener('click', openGallery);
animMore.addEventListener('click', function () {
  animReturnFocus = animMore;
  openAnim();
});
document.querySelectorAll('[data-profile-back]').forEach(function (b) {
  b.addEventListener('click', closeProfile);
});
document.querySelectorAll('[data-gallery-back]').forEach(function (b) {
  b.addEventListener('click', closeGallery);
});
document.querySelectorAll('[data-anim-back]').forEach(function (b) {
  b.addEventListener('click', closeAnim);
});
document.querySelector('[data-anim-contact]').addEventListener('click', function () {
  navigateRoute({ page: 'home', hash: '#contact', section: 'contact' });
});
/* ===== 配信素材デモ ===== */
var popEl = document.getElementById('stream-pop');
var popImgs = {};
popEl.querySelectorAll('[data-pop-img]').forEach(function (img) {
  popImgs[img.getAttribute('data-pop-img')] = img;
});
var popStream = popEl.closest('.stream');
var popToken = 0;
var popWarmed = false;
var popPreloads = [];
/* 2枚とも配信で使えるイラスト・アニメーションのページを開いたときに先読みする（トップ表示の邪魔をしないため）。
 片方だけ先読みすると、もう片方は押してから読み込み待ちになって出てこないことがある */
function warmPopImages() {
  if (popWarmed) return;
  popWarmed = true;
  Object.keys(popImgs).forEach(function (k) {
    var pre = new Image();
    pre.src = popImgs[k].getAttribute('src');
    popPreloads.push(pre);
  });
}
function schedulePopHide(b, token, delay) {
  clearTimeout(popEl._t);
  popEl._t = setTimeout(function () {
    if (token !== popToken) return;
    popEl.classList.remove('show');
    b.classList.remove('active');
  }, delay);
}
document.querySelectorAll('[data-pop]').forEach(function (b) {
  b.addEventListener('click', function () {
    var token = ++popToken;
    document.querySelectorAll('[data-pop]').forEach(function (x) {
      x.classList.remove('active');
    });
    b.classList.add('active');
    /* GIFは2枚とも最初から置いてあり、表示を切り替えるだけ。
 srcを差し替えると端末によっては読み込み直しになって画像が出ないことがあるため */
    var kind = b.getAttribute('data-pop-kind') || 'default';
    var img = popImgs[kind] || popImgs['default'];
    Object.keys(popImgs).forEach(function (k) {
      popImgs[k].hidden = popImgs[k] !== img;
    });
    /* 押した瞬間に必ず表示する（読み込み完了を待ってから出すと、出ないことがある） */
    popEl.classList.remove('show');
    void popEl.offsetWidth;
    popEl.classList.add('show');
    /* スマホではボタンが配信画面の下に縦並びになるため、画面の上側が
 見切れた位置で押されるとポップが出ても見えない。見切れていたら画面内へ戻す */
    if (popStream) {
      var rect = popStream.getBoundingClientRect();
      if (rect.top < 64 || rect.bottom > window.innerHeight) {
        popStream.scrollIntoView({
          block: 'center',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
      }
    }
    /* 表示時間は画像が出てから4秒。まだ読み込み中なら、届いてから数える
 （届かない場合に備えて8秒で一旦閉じる） */
    if (img.complete && img.naturalWidth > 0) {
      schedulePopHide(b, token, 4000);
    } else {
      schedulePopHide(b, token, 8000);
      img.addEventListener(
        'load',
        function () {
          schedulePopHide(b, token, 4000);
        },
        { once: true },
      );
    }
  });
});
