/* ===== Newsletter（お知らせ） ===== */
/* ギャラリー詳細を開かない記事（個人活動など）のリンク先。記事IDをキーにする */
var newsLinks = {
  'news-personal-comitia158': [
    'https://www.fanbox.cc/manage/posts/13011956',
    'FANBOXで詳細を見る↗',
  ],
};
/* NEWSLETTERのお仕事は、ギャラリーの仕事を新着順（ギャラリーと同じ並び）に並べて自動生成する。
 作品をギャラリーに追加すればここにも新着として出る。画像のない非公開案件は除く。
 個人活動はHTML側の告知（コミティア参加など）だけを、日付順に混ぜて表示する */
var newsList = document.querySelector('.news-list');
ALL_ITEMS.filter(function (item) {
  return item.cat === 'work' && !item.noimg;
})
  .map(function (item, i) {
    return { item: item, i: i };
  })
  .sort(gpNewestFirst)
  .slice(0, 9)
  .forEach(function (x) {
    var item = x.item;
    var box = document.createElement('div');
    box.className = 'news-item';
    box.dataset.category = 'work';
    box.dataset.date = gpSortKey(item);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.toggle = 'news-work-' + item.id;
    btn.dataset.galleryId = item.id;
    btn.setAttribute('aria-haspopup', 'dialog');
    var img = document.createElement('img');
    img.className = 'thumb';
    img.src = 'assets/gallery/' + item.id + '.webp';
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    var body = document.createElement('span');
    var t = document.createElement('span');
    t.className = 't';
    t.textContent = item.t.indexOf('skeb') === 0 ? 'skebの作品を追加しました' : item.t;
    var meta = document.createElement('span');
    meta.className = 'news-meta';
    var cat = document.createElement('span');
    cat.className = 'news-cat';
    cat.dataset.cat = 'work';
    cat.textContent = 'お仕事';
    var time = document.createElement('time');
    time.className = 'news-date';
    if (item.d) time.dateTime = item.d;
    time.textContent = gpDateLabel(item);
    meta.appendChild(cat);
    meta.appendChild(time);
    body.appendChild(t);
    body.appendChild(meta);
    btn.appendChild(img);
    btn.appendChild(body);
    box.appendChild(btn);
    newsList.appendChild(box);
  });
/* お仕事と個人活動の告知を日付の新しい順に混ぜる。表示は常に5件まで（More!なし） */
Array.prototype.slice
  .call(newsList.children)
  .sort(function (a, b) {
    return a.dataset.date < b.dataset.date ? 1 : -1;
  })
  .forEach(function (el) {
    newsList.appendChild(el);
  });
var lastOpener = null;
function openNews(trigger) {
  var gId = trigger.dataset.galleryId;
  if (gId) {
    var gItem = ALL_ITEMS.filter(function (item) {
      return item.id === gId;
    })[0];
    var gBox = trigger.closest('.news-item');
    if (gItem) {
      openGalleryModal(gItem, trigger, {
        newsCat: gBox.querySelector('.news-cat').textContent,
        newsDate: gBox.querySelector('.news-date').textContent,
      });
      return;
    }
  }
  var detail = document.getElementById(trigger.dataset.toggle);
  var box = trigger.closest('.news-item');
  var title = box.querySelector('.t');
  var img = box.querySelector('img.thumb');
  var modalImg = document.getElementById('news-modal-img');
  if (img) {
    modalImg.src = img.getAttribute('src').replace(/-t\.webp$/, '.jpg');
    modalImg.alt = title.textContent;
  }
  document.getElementById('news-modal-date').textContent =
    box.querySelector('.news-date').textContent;
  var catEl = document.getElementById('news-modal-cat');
  catEl.textContent = box.querySelector('.news-cat').textContent;
  catEl.dataset.cat = box.dataset.category;
  document.getElementById('news-modal-title').textContent = title.textContent;
  document.getElementById('news-modal-text').textContent = detail.textContent.trim();
  var link = newsLinks[trigger.dataset.toggle] || ['#gallery', '関連作品を見る'];
  var linkEl = document.getElementById('news-modal-link');
  linkEl.textContent = link[1];
  linkEl.href = link[0];
  if (/^https?:/.test(link[0])) {
    linkEl.rel = 'noopener';
    linkEl.target = '_blank';
  } else {
    linkEl.removeAttribute('rel');
    linkEl.removeAttribute('target');
  }
  lastOpener = trigger;
  showPopout(newsModal);
  document.body.classList.add('modal-open');
  document.getElementById('news-modal-close').focus();
}
function closeNews() {
  if (!isPopoutOpen(newsModal)) return;
  consumePopoutHistory(newsModal);
  hidePopout(newsModal);
  document.body.classList.remove('modal-open');
  if (lastOpener) lastOpener.focus({ preventScroll: true });
}
document.querySelectorAll('[data-toggle]').forEach(function (b) {
  b.addEventListener('click', function () {
    openNews(b);
  });
});
document.getElementById('news-modal-close').addEventListener('click', closeNews);
newsModal.querySelector('[data-close]').addEventListener('click', closeNews);
document.getElementById('news-modal-link').addEventListener('click', function (e) {
  var href = this.getAttribute('href') || '';
  if (/^https?:/.test(href)) {
    closeNews();
    return;
  }
  e.preventDefault();
  hidePopout(newsModal);
  document.body.classList.remove('modal-open');
  openGallery();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && isPopoutOpen(newsModal)) closeNews();
});
var newsFilter = 'all';
function renderNews() {
  var shown = 0;
  document.querySelectorAll('.news-item').forEach(function (el) {
    var match = newsFilter === 'all' || el.dataset.category === newsFilter;
    el.hidden = !match || shown >= 5;
    if (match && shown < 5) shown++;
  });
}
document.querySelectorAll('[data-news-filter]').forEach(function (b) {
  b.addEventListener('click', function () {
    newsFilter = b.dataset.newsFilter;
    document.querySelectorAll('[data-news-filter]').forEach(function (x) {
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
    renderNews();
  });
});
renderNews();
