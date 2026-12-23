/* ===== 出現アニメーションとページ切り替え ===== */
/* 見出しの出現アニメーション */
var headings = document.querySelectorAll('section h2,.profile-sec>h3,.profile-intro h3');
if (
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  !('IntersectionObserver' in window)
) {
  headings.forEach(function (h) {
    h.classList.add('reveal', 'inview');
  });
} else {
  headings.forEach(function (h) {
    h.classList.add('reveal');
  });
  var headingObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('inview');
          headingObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 12% 0px' },
  );
  headings.forEach(function (h) {
    headingObserver.observe(h);
  });
}
/* ページ切り替えの色面：緑が入り、半分を過ぎてから黄色が追従し、どちらも止まらず右へ抜けていく。
 緑が画面を覆うのは動きの真ん中（.72秒の半分＝360ミリ秒）なので、そこでページを切り替える。
 黄色が抜け終わるのは遅れ.09秒＋.60秒＝約.69秒。
 動きを減らす設定のときは、そのまま瞬時に切り替える。
 切り替えの最中に別のメニューを押されたら、予約済みの切り替えを
 最新の目的地に差し替える（古い予約が後から発火して、押した先を上書きしないように）。
 色面が覆い終わった後（切り替え済み）の押下は、その場で瞬時に切り替える */
var wipeBusy = false;
var wipeSwapTimer = null;
var wipeSwapped = true;
var wipeStartAt = 0;
function cancelPendingWipeSwap() {
  if (wipeSwapTimer) {
    clearTimeout(wipeSwapTimer);
    wipeSwapTimer = null;
  }
}
function pageWipe(swap) {
  var el = document.getElementById('page-wipe');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cancelPendingWipeSwap();
    swap();
    return;
  }
  if (wipeBusy) {
    if (wipeSwapped) {
      swap();
      return;
    }
    cancelPendingWipeSwap();
    var delay = Math.max(0, 360 - (Date.now() - wipeStartAt));
    wipeSwapTimer = setTimeout(function () {
      wipeSwapTimer = null;
      wipeSwapped = true;
      swap();
    }, delay);
    return;
  }
  wipeBusy = true;
  wipeSwapped = false;
  wipeStartAt = Date.now();
  el.classList.remove('run');
  void el.offsetWidth;
  el.classList.add('run');
  wipeSwapTimer = setTimeout(function () {
    wipeSwapTimer = null;
    wipeSwapped = true;
    swap();
  }, 360);
  setTimeout(function () {
    el.classList.remove('run');
    wipeBusy = false;
    wipeSwapped = true;
  }, 800);
}
/* 画像の出現：見えてきたら下から少し浮かびながら、
 並び順に少しずつ遅れて出る。動きを減らす設定では最初から見えている */
var floatObserver = null;
function observeFloatItems(items) {
  if (!floatObserver) return;
  items.forEach(function (el, i) {
    el.classList.add('float-in');
    el.style.transitionDelay = (i % 4) * 50 + 'ms';
    floatObserver.observe(el);
  });
}
if (
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  'IntersectionObserver' in window
) {
  floatObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('inview');
          floatObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 8% 0px' },
  );
  /* ギャラリー以外の画像も同じように。グループごとに呼んで、遅れはグループ内で順番に付ける。
 トップ画像とポップアウト内の画像は対象外 */
  [
    '.about-art img',
    '.skill-item .icon img,.skill-item .icon video',
    '.g-grid .work img,.g-grid .work video',
    '.news-list .thumb',
    '.profile-icon img',
    '.ref-grid button',
    '.asset-visual',
    '.stream',
    '.asset-trio img,.asset-pair img,.asset-example',
  ].forEach(function (sel) {
    observeFloatItems(document.querySelectorAll(sel));
  });
}
