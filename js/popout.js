/* ===== ポップアウト（作品詳細） ===== */
var gModal = document.getElementById('g-modal');
var newsModal = document.getElementById('news-modal');
var popoutNative = {};
/* ポップアウト用に足した履歴の持ち主（モーダルのid）。ブラウザの「戻る」で
 ポップアウトだけ閉じるため、開くときに現在のページのまま履歴を1つ足す */
var popoutHistoryId = null;
/* ×・Esc・背景クリックで閉じるときは、足した履歴を history.back() で消費する。
 そのとき起きる popstate はページ遷移ではないので、pages.js 側で無視する */
var popoutSuppressPopstate = false;
var popoutSuppressToken = 0;
function isPopoutOpen(el) {
  return el.hasAttribute('open');
}
function showPopout(el) {
  var wasOpen = isPopoutOpen(el);
  if (el.showModal && !el.open) {
    el.showModal();
    popoutNative[el.id] = true;
  } else if (!el.open) {
    el.setAttribute('open', '');
    popoutNative[el.id] = false;
  }
  /* 前後移動「<」「>」など、開いたままの中身の差し替えでは履歴を増やさない */
  if (!wasOpen && !popoutHistoryId) {
    try {
      var base =
        history.state && history.state.page
          ? history.state
          : { page: typeof currentPage !== 'undefined' ? currentPage : 'home', hash: '' };
      history.replaceState(Object.assign({}, base, { scrollY: window.scrollY }), '');
      history.pushState(Object.assign({}, base, { scrollY: window.scrollY, popout: el.id }), '');
      popoutHistoryId = el.id;
    } catch (e) {}
  }
  if (typeof moveCursorFollower === 'function') moveCursorFollower(el);
}
function hidePopout(el) {
  if (el.open && el.close) el.close();
  el.removeAttribute('open');
  popoutNative[el.id] = false;
  if (popoutHistoryId === el.id) popoutHistoryId = null;
  if (typeof moveCursorFollower === 'function') moveCursorFollower(document.body);
}
/* ×・Esc・背景クリックで閉じるときに呼ぶ。足した履歴を戻して消費し、
 次の「戻る」が空振りしたりポップアウトが再表示されたりしないようにする */
function consumePopoutHistory(el) {
  if (popoutHistoryId !== el.id) return;
  popoutHistoryId = null;
  popoutSuppressPopstate = true;
  var token = ++popoutSuppressToken;
  setTimeout(function () {
    if (popoutSuppressToken === token) popoutSuppressPopstate = false;
  }, 1000);
  try {
    history.back();
  } catch (e) {
    popoutSuppressPopstate = false;
  }
}
function closeAllPopouts() {
  hidePopout(gModal);
  hidePopout(newsModal);
  document.body.classList.remove('modal-open');
  document.getElementById('g-modal-media').textContent = '';
  setSimpleMode(false);
}
gModal.addEventListener('cancel', function (e) {
  e.preventDefault();
  closeGalleryModal();
});
newsModal.addEventListener('cancel', function (e) {
  e.preventDefault();
  closeNews();
});
var gOpener = null;
var simpleList = null,
  simpleIndex = 0;
function setSimpleMode(on) {
  gModal.querySelector('.dialog').classList.toggle('simple', on);
  document.getElementById('g-modal-nav').hidden = !on;
  document.getElementById('g-modal-prev').hidden = !on;
  document.getElementById('g-modal-next').hidden = !on;
  document.getElementById('g-modal-meta').hidden = on;
  document.getElementById('g-modal-title').hidden = on;
  document.getElementById('g-modal-desc').hidden = on;
  if (on) document.getElementById('g-modal-link-row').hidden = true;
  if (!on) simpleList = null;
}
function openSimpleLightbox(list, index, opener) {
  simpleList = list;
  simpleIndex = index;
  gOpener = opener;
  setSimpleMode(true);
  var mediaEl = document.getElementById('g-modal-media');
  mediaEl.textContent = '';
  if (list[index].video) {
    var bigVideo = document.createElement('video');
    bigVideo.className = 'big';
    bigVideo.src = list[index].video;
    bigVideo.poster = list[index].src;
    bigVideo.autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bigVideo.muted = true;
    bigVideo.loop = true;
    bigVideo.controls = true;
    bigVideo.playsInline = true;
    bigVideo.setAttribute('aria-label', (list[index].alt || '') + 'の動画');
    mediaEl.appendChild(bigVideo);
  } else {
    var big = document.createElement('img');
    big.className = 'big';
    big.src = list[index].src;
    big.alt = list[index].alt || '';
    big.decoding = 'async';
    mediaEl.appendChild(big);
  }
  var wasOpen = isPopoutOpen(gModal);
  showPopout(gModal);
  document.body.classList.add('modal-open');
  if (!wasOpen) document.getElementById('g-modal-close').focus();
}
function stepSimple(dir) {
  if (!simpleList || !simpleList.length) return;
  openSimpleLightbox(
    simpleList,
    (simpleIndex + dir + simpleList.length) % simpleList.length,
    gOpener,
  );
}
document.getElementById('g-modal-prev').addEventListener('click', function () {
  stepSimple(-1);
});
document.getElementById('g-modal-next').addEventListener('click', function () {
  stepSimple(1);
});
/* Xポスト埋め込み：widgets.jsは最初に必要になったときだけ読み込む */
var xWidgetsLoading = false;
function loadXEmbed(el) {
  function render() {
    if (window.twttr && window.twttr.widgets) window.twttr.widgets.load(el);
  }
  if (window.twttr) {
    render();
    return;
  }
  if (xWidgetsLoading) {
    var wait = setInterval(function () {
      if (window.twttr) {
        clearInterval(wait);
        render();
      }
    }, 300);
    setTimeout(function () {
      clearInterval(wait);
    }, 10000);
    return;
  }
  xWidgetsLoading = true;
  var s = document.createElement('script');
  s.src = 'https://platform.twitter.com/widgets.js';
  s.async = true;
  s.charset = 'utf-8';
  s.onload = render;
  document.head.appendChild(s);
}
function gpYouTubeFacade(item, ytId) {
  /* YouTube埋め込みは、埋め込んでいるページのアドレス（Referer）がYouTubeに届かないと
 「動画プレーヤーの設定エラー（エラー153）」で再生できない。
 file://で開いたときや、アドレスを伏せる埋め込み環境（プレビュー等）では届かないため、
 その場合は埋め込まず、YouTubeへ飛ぶカードを出す。本番（https）では埋め込みをそのまま出す */
  var wrap = document.createElement('div');
  wrap.className = 'video-wrap';
  var canEmbed = /^https?:$/.test(location.protocol);
  /* アドレスを伏せる埋め込み環境では、保存領域へのアクセスが拒否されることで見分ける */
  try {
    if (!window.localStorage) canEmbed = false;
  } catch (e) {
    canEmbed = false;
  }
  if (!canEmbed) {
    var a = document.createElement('a');
    a.className = 'video-link';
    a.href = 'https://www.youtube.com/watch?v=' + ytId;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', item.t + ' の動画をYouTubeで見る');
    var play = document.createElement('span');
    play.className = 'play';
    play.setAttribute('aria-hidden', 'true');
    play.textContent = '▶';
    var label = document.createElement('span');
    label.textContent = 'YouTubeで見る ↗';
    a.appendChild(play);
    a.appendChild(label);
    wrap.appendChild(a);
    return wrap;
  }
  var frame = document.createElement('iframe');
  /* アドレスをYouTubeへ送る設定は、srcより先に入れる */
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + ytId + '?rel=0';
  frame.title = item.t + ' の動画';
  frame.loading = 'lazy';
  frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  wrap.appendChild(frame);
  return wrap;
}
function openGalleryModal(item, opener, opts) {
  opts = opts || {};
  gOpener = opener;
  setSimpleMode(false);
  var mediaEl = document.getElementById('g-modal-media');
  mediaEl.textContent = '';
  var bigSrc = item.noimg
    ? NO_IMAGE
    : item.img ||
      (/^[wp]\d+$/.test(item.id)
        ? 'assets/gallery/' + item.id + '.webp'
        : 'assets/work/' + item.id + '.jpg');
  var mediaList = GP_MEDIA[item.id] || [];
  var uploaded = mediaList.filter(function (m) {
    return m[0] === 'v';
  })[0];
  if (uploaded) {
    /* アップロード動画がある作品は、静止画の代わりに動画を主役にする（ポスターは一覧と同じ画像） */
    var video = document.createElement('video');
    video.className = 'big';
    video.src = 'assets/video/' + uploaded[1] + '.mp4';
    video.poster = bigSrc;
    video.controls = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', item.t + ' の動画');
    mediaEl.appendChild(video);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
  } else if (!(
    item.noimg &&
    mediaList.some(function (m) {
      return m[0] === 'x';
    })
  )) {
    /* 画像ファイルがなくXポスト埋め込みがある作品は、ポスト自体を主役にして「no image」は出さない */
    var big = document.createElement('img');
    big.className = 'big';
    big.src = bigSrc;
    big.alt = item.t;
    big.decoding = 'async';
    mediaEl.appendChild(big);
  }
  if (item.img2) {
    var big2 = document.createElement('img');
    big2.className = 'big';
    big2.src = 'assets/work/' + item.img2 + '.jpg';
    big2.alt = item.t + '（2枚目）';
    big2.loading = 'lazy';
    big2.decoding = 'async';
    mediaEl.appendChild(big2);
  }
  (item.imgs || []).forEach(function (src, i) {
    var extra = document.createElement('img');
    extra.className = 'big';
    extra.src = src;
    extra.alt = item.t + '（' + (i + 2) + '枚目）';
    extra.loading = 'lazy';
    extra.decoding = 'async';
    mediaEl.appendChild(extra);
  });
  /* XポストとYouTubeはデータの並び順で出す。動画ファイルは上で出したので除く */
  var embeddedYt = {};
  mediaList.forEach(function (m) {
    if (m[0] === 'x') {
      var box = document.createElement('div');
      box.className = 'x-embed';
      var bq = document.createElement('blockquote');
      bq.className = 'twitter-tweet';
      bq.setAttribute('data-lang', 'ja');
      bq.setAttribute('data-dnt', 'true');
      var handle = (m[1].match(/x\.com\/([^\/]+)\/status\//) || [])[1];
      var a = document.createElement('a');
      a.href = m[1];
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent =
        (handle === '7name_' ? '告知ポスト' : handle ? '@' + handle + 'のポスト' : 'ポスト') +
        'を見る（X）↗';
      bq.appendChild(a);
      box.appendChild(bq);
      mediaEl.appendChild(box);
      loadXEmbed(box);
    } else if (m[0] === 'y') {
      embeddedYt[m[1]] = true;
      mediaEl.appendChild(gpYouTubeFacade(item, m[1]));
    }
  });
  /* リンクにYouTube動画がある作品は再生ボタンを出す */
  var linkYt = gpYouTubeId(item);
  if (linkYt && !embeddedYt[linkYt]) mediaEl.appendChild(gpYouTubeFacade(item, linkYt));
  /* NEWSLETTERから開いたときは、お知らせのタグ・日付・見出しだけ残し、中身はギャラリーと共通にする */
  var metaText = gpMeta(item);
  if (opts.newsCat)
    metaText =
      opts.newsCat +
      (opts.newsDate && opts.newsDate !== item.y && opts.newsDate !== gpDateLabel(item)
        ? ' / ' + opts.newsDate
        : '') +
      '　|　' +
      metaText;
  document.getElementById('g-modal-meta').textContent = metaText;
  document.getElementById('g-modal-title').textContent = opts.newsTitle || item.t;
  var descEl = document.getElementById('g-modal-desc');
  /* クレジット（イラスト：○○ など）は説明文の名前自体を文字リンクにする */
  var credit = gpCreditLinks(item);
  gpRenderDesc(descEl, item, credit);
  /* リンクボタン：クレジット分（名前リンクにしたもの）と、埋め込んだもの（動画ファイル・Xポスト・YouTube動画）と重なる分は除き、表記を分かりやすくする */
  var embeddedX = {};
  mediaList.forEach(function (m) {
    if (m[0] === 'x') embeddedX[m[1]] = true;
  });
  var seenLabels = {};
  var row = document.getElementById('g-modal-link-row');
  row.textContent = '';
  (item.links || []).forEach(function (link, linkIndex) {
    if (credit.usedUrls[link[1]]) return;
    var url = link[1];
    /* ポップアウト内に動画を埋め込んで出している作品は、「作品の動画」リンクボタンは重なるので出さない
 （埋め込んでいない別の動画リンクはそのまま残す） */
    var ytId = gpYouTubeIdOf(url);
    if (ytId && (embeddedYt[ytId] || ytId === linkYt)) return;
    var label = gpLinkLabel(link[0], url, item);
    if (!label) return;
    seenLabels[label] = (seenLabels[label] || 0) + 1;
    var a = document.createElement('a');
    a.className = 'pill more g-link';
    a.textContent = label + (seenLabels[label] > 1 ? ' ' + seenLabels[label] : '') + '↗';
    a.href = url;
    /* 外部サイトは新しいタブで開く（BOOTH等は埋め込み表示を拒否するため、
 同じ画面で開くと繋がらないことがある。ポップアウトもそのまま残る） */
    a.target = '_blank';
    a.rel = 'noopener';
    row.appendChild(a);
  });
  /* 同じ表記が複数ある場合は1つ目にも番号を付ける */
  Object.keys(seenLabels).forEach(function (label) {
    if (seenLabels[label] < 2) return;
    Array.prototype.forEach.call(row.children, function (a) {
      if (a.textContent === label + '↗') a.textContent = label + ' 1↗';
    });
  });
  row.hidden = !row.children.length;
  showPopout(gModal);
  document.body.classList.add('modal-open');
  document.getElementById('g-modal-close').focus();
}
function closeGalleryModal() {
  if (!isPopoutOpen(gModal)) return;
  consumePopoutHistory(gModal);
  hidePopout(gModal);
  setSimpleMode(false);
  document.body.classList.remove('modal-open');
  /* 動画・YouTubeの再生を止める */
  document.getElementById('g-modal-media').textContent = '';
  if (gOpener) gOpener.focus({ preventScroll: true });
}
document.getElementById('g-modal-close').addEventListener('click', closeGalleryModal);
gModal.querySelector('[data-g-close]').addEventListener('click', closeGalleryModal);
document.addEventListener('keydown', function (e) {
  if (!isPopoutOpen(gModal)) return;
  /* showModalが使える環境ではEscはcancelイベント側で閉じる（二重に閉じない） */
  if (e.key === 'Escape' && !popoutNative[gModal.id]) closeGalleryModal();
  else if (simpleList && e.key === 'ArrowLeft') stepSimple(-1);
  else if (simpleList && e.key === 'ArrowRight') stepSimple(1);
});
/* showModalが使えない環境だけ、Tabの移動先をポップアウトの中に留める */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Tab') return;
  var modal = isPopoutOpen(gModal) ? gModal : isPopoutOpen(newsModal) ? newsModal : null;
  if (!modal || popoutNative[modal.id]) return;
  var items = Array.prototype.filter.call(
    modal.querySelectorAll('button,a[href],video[controls]'),
    function (el) {
      return !el.disabled && el.getClientRects().length > 0;
    },
  );
  if (!items.length) return;
  var first = items[0],
    last = items[items.length - 1];
  if (!modal.contains(document.activeElement)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  } else if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
