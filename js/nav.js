/* ===== ナビとページ移動 ===== */
var snav = document.getElementById('snav');
var menuBtn = document.getElementById('menu-btn');
function setMenu(open) {
  snav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
}
menuBtn.addEventListener('click', function () {
  setMenu(!snav.classList.contains('open'));
});
document.querySelectorAll('#snav-links .nav-link').forEach(function (a) {
  a.addEventListener('click', function () {
    setMenu(false);
  });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && snav.classList.contains('open')) {
    setMenu(false);
    menuBtn.focus();
  }
});
var menuMq = window.matchMedia('(min-width:861px)');
var onMenuMq = function (e) {
  if (e.matches) setMenu(false);
};
/* 古いSafariはMediaQueryListのaddEventListenerを持たず、ここで止まると
 この後のメニュー遷移の登録まで届かなくなるため、旧形式にも対応する */
if (menuMq.addEventListener) menuMq.addEventListener('change', onMenuMq);
else if (menuMq.addListener) menuMq.addListener(onMenuMq);

var scrollBehaviorTimer = null;
function instantScrollTo(y) {
  var root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  /* オプション形式（behavior指定）のscrollToは、受け付けない・CSSのsmoothに
 引っ張られて途中で止まる端末があるため、古典的な2引数形式で移動する。
 smoothへの復帰をすぐ行うと移動が打ち消されることがあるので少し遅らせる */
  window.scrollTo(0, y);
  if (scrollBehaviorTimer) clearTimeout(scrollBehaviorTimer);
  scrollBehaviorTimer = setTimeout(function () {
    scrollBehaviorTimer = null;
    root.style.scrollBehavior = '';
  }, 80);
}
/* 詳細ページからホームの各欄（Category・News・Contact）へ移るとき用。
 表示の切り替え直後はレイアウトやフォーカスの都合でスクロールが
 打ち消されることがあるため、色面が抜ける前に同じ位置へ数回寄せて
 確実に届ける。すでに届いていれば見た目は変わらない */
function scrollToSection(target) {
  var go = function () {
    instantScrollTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72));
  };
  go();
  requestAnimationFrame(go);
  setTimeout(go, 160);
  setTimeout(go, 500);
}
/* ホーム内での移動。アンカーの標準動作に任せず、ボタンからなめらかにスクロールする
 （表示環境によっては # 付きリンクのタップが遷移として扱われ、移動しないことがあるため） */
function smoothScrollToSection(target) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scrollToSection(target);
    return;
  }
  var root = document.documentElement;
  root.style.scrollBehavior = 'smooth';
  window.scrollTo(0, Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72));
  if (scrollBehaviorTimer) clearTimeout(scrollBehaviorTimer);
  scrollBehaviorTimer = setTimeout(function () {
    scrollBehaviorTimer = null;
    root.style.scrollBehavior = '';
  }, 900);
}
document.querySelectorAll('[data-nav]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    if (a.blur) a.blur();
    setMenu(false);
    if (a.dataset.home !== undefined) {
      navigateRoute({ page: 'home', hash: '#top' });
      return;
    }
    if (a.dataset.openPage === 'profile') {
      openProfile();
      return;
    }
    if (a.dataset.openPage === 'gallery') {
      openGallery();
      return;
    }
    if (a.dataset.openPage === 'anim') {
      openAnim();
      return;
    }
    var route = routeFromHash(a.dataset.nav);
    navigateRoute(route, { smooth: currentPage === 'home' && route.page === 'home' });
  });
});
initRoute();
