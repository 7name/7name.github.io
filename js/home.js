/* ===== ホームの画像表示・コピー・参考資料 ===== */
/* トップのギャラリーは詳細なし。画像だけ大きく出して、下の「<」「>」で移動できる。
 動画（アップロードMP4）がある作品はカード状態でも無音・ループで自動再生し、
 大きく開いたときも動画で出す（data-videoに動画パス、data-fullにポスター画像） */
var repItems = Array.prototype.slice.call(document.querySelectorAll('#g-grid .work'));
var repList = repItems.map(function (b) {
  var img = b.querySelector('img');
  var cap = b.querySelector('.cap>span');
  return {
    src: b.dataset.full || (img ? img.getAttribute('src') : ''),
    alt: img ? img.alt : cap ? cap.textContent : '',
    video: b.dataset.video || null,
  };
});
repItems.forEach(function (b, i) {
  /* キャプションは1行省略なので、全文はホバーでも分かるようにする */
  var capTitle = b.querySelector('.cap>span');
  if (capTitle) b.title = capTitle.textContent;
  b.addEventListener('click', function () {
    openSimpleLightbox(repList, i, b);
  });
});

/* クリップボードへのコピー。使えない・失敗した場合は fallback を呼ぶ */
function copyText(text, done, fallback) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else {
    fallback();
  }
}
/* ガイドライン：ハッシュタグのコピーと、設定資料のポップアウト */
var tagNote = document.getElementById('tag-note');
document.querySelectorAll('[data-copy]').forEach(function (b) {
  b.addEventListener('click', function () {
    var text = b.dataset.copy;
    function done() {
      document.querySelectorAll('[data-copy]').forEach(function (x) {
        x.classList.remove('copied');
      });
      b.classList.add('copied');
      if (tagNote) tagNote.textContent = text + ' をコピーしました。';
      clearTimeout(b._t);
      b._t = setTimeout(function () {
        b.classList.remove('copied');
      }, 2000);
    }
    copyText(text, done, fallbackCopy);
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (e) {}
      if (copied) {
        done();
      } else if (tagNote) {
        tagNote.textContent = 'コピーできませんでした。' + text + ' をそのままお使いください。';
      }
      document.body.removeChild(ta);
    }
  });
});
/* 参考資料もホームギャラリーと同じく、大きく出して下の「<」「>」で移動できる。
 メイド新衣装の資料は動画。
 一覧では静止画で、大きく開いたときだけ動く形で出す */
var refItems = Array.prototype.slice.call(document.querySelectorAll('#ref-grid button'));
var refList = refItems.map(function (b) {
  return { src: b.dataset.img, alt: b.dataset.ref, video: b.dataset.video || null };
});
/* 動きを減らす設定では、自動再生の動画（ホームギャラリー・カテゴリーのLive2D）も止める */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach(function (v) {
    v.removeAttribute('autoplay');
    v.pause();
  });
}
refItems.forEach(function (b, i) {
  b.addEventListener('click', function () {
    openSimpleLightbox(refList, i, b);
  });
});
