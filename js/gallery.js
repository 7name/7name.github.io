/* ===== ギャラリー：色分け・日付・並び順・リンク表記 ===== */
/* ギャラリーの大分類の表示名 */
var GP_CAT = { work: '仕事', original: 'オリジナル', fanart: 'ファンアート' };
var gpTab = 'work',
  gpSub = 'all';
var gpGrid = document.getElementById('gp-grid');
var gpSubRow = document.getElementById('gp-sub');
/* 色分け：イラスト=緑／デフォルメ=黄色／Live2D=水色／その他=白（マンガも白）。
 デフォルメ・Live2DのID指定は works-data.js の GP_DEFORM / GP_LIVE2D */
var GP_KIND = {
  illust: 'イラスト',
  deform: 'デフォルメ',
  live2d: 'Live2D',
  manga: 'マンガ',
  other: 'その他',
};
function gpKind(item) {
  if (GP_LIVE2D[item.id]) return 'live2d';
  if (GP_DEFORM[item.id]) return 'deform';
  var tags = item.tags || [];
  /* アニメーションはイラスト／デフォルメに含める。同人誌・色紙もイラスト扱い */
  if (tags.indexOf('マンガ') >= 0) return 'manga';
  if (tags.indexOf('イラスト') >= 0 || tags.indexOf('同人誌') >= 0 || item.id === 'p083')
    return 'illust';
  if (tags.indexOf('Live2D') >= 0) return 'live2d';
  if (
    item.cat === 'fanart' ||
    tags.some(function (t) {
      return (
        ['まうとこ', 'むうほよ', 'オリジナル', '二次創作', 'グッズ', '音楽活動'].indexOf(t) >= 0
      );
    })
  )
    return 'illust';
  return 'other';
}
function gpYearNum(item) {
  var m = /^(\d{4})/.exec(item.y || '');
  return m ? parseInt(m[1], 10) : 0;
}
/* 日付表示：月日まで分かるものは「2026年4月30日」、分からないものは年のまま */
function gpDateLabel(item) {
  if (item.d) {
    var p = item.d.split('-');
    return p[0] + '年' + parseInt(p[1], 10) + '月' + parseInt(p[2], 10) + '日';
  }
  return item.y || '';
}
/* 一覧キャプション用の短い日付：年別に並んでいるので月日だけ（詳細では年月日を出す） */
function gpDateShort(item) {
  if (item.d) {
    var p = item.d.split('-');
    return parseInt(p[1], 10) + '/' + parseInt(p[2], 10);
  }
  return '';
}
/* 並び順のキー：月日まで分かるものはその日付、年のみのものはその年の最後（1月1日扱い） */
function gpSortKey(item) {
  if (item.d) return item.d;
  var y = gpYearNum(item);
  return y ? y + '-01-01' : '0000-01-01';
}
/* 新着順の比較（{item,i} の形で並べる。同じ日付は元の並びを保つ） */
function gpNewestFirst(a, b) {
  var ka = gpSortKey(a.item),
    kb = gpSortKey(b.item);
  if (ka !== kb) return ka < kb ? 1 : -1;
  var da = a.item.d ? 1 : 0,
    db = b.item.d ? 1 : 0;
  if (da !== db) return db - da;
  return a.i - b.i;
}
function gpMeta(item) {
  /* 詳細のメタ行：大分類 / ジャンル / 年。カテゴリと重なるタグ（ファンアートの「二次創作」等）と
 重複タグは出さない。タグの順番は下の並びにそろえる */
  var order = [
    'イラスト',
    'Live2D',
    'マンガ',
    'アニメーション',
    'デザイン',
    '同人誌',
    'グッズ',
    '音楽活動',
    'まうとこ',
    'むうほよ',
    'その他',
  ];
  var kind = gpKind(item);
  var tags = (item.tags || [])
    .filter(function (t, i, arr) {
      if (arr.indexOf(t) !== i) return false;
      if (t === '二次創作' || t === 'オリジナル') return false;
      if (kind === 'deform' && t === 'イラスト') return false;
      return true;
    })
    .sort(function (a, b) {
      return order.indexOf(a) - order.indexOf(b);
    });
  var parts = [GP_CAT[item.cat]];
  if (kind === 'deform') parts.push('デフォルメ');
  if (tags.length) parts.push(tags.join('・'));
  if (item.y) parts.push(gpDateLabel(item));
  return parts.join(' / ');
}
function gpYouTubeId(item) {
  var links = item.links || [];
  for (var i = 0; i < links.length; i++) {
    var id = gpYouTubeIdOf(links[i][1]);
    if (id) return id;
  }
  return null;
}
function gpYouTubeIdOf(url) {
  var m = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/|shorts\/))([A-Za-z0-9_-]{6,})/,
  );
  return m ? m[1] : null;
}
/* リンクの表記：誰の・何のリンクか分かる名前にする（「X」「X」「YouTube」と並ばないように）。
 返り値がnullのものは出さない（ポップアウト内に埋め込んだ動画ファイルそのものなど） */
function gpLinkLabel(label, url, item) {
  var host = '',
    path = '';
  try {
    var u = new URL(url);
    host = u.hostname.replace(/^www\./, '');
    path = u.pathname;
  } catch (e) {}
  if (/\.mp4($|\?)/i.test(url) || host.indexOf('prod-files') === 0 || host === 'file.notion.com')
    return null;
  var m;
  if (host === 'x.com' || host === 'twitter.com' || host === 'mobile.twitter.com') {
    /* Xのポスト（告知ポスト含む）へのボタンは出さない。ポスト自体は埋め込みで出す */
    if (/^\/[^\/]+\/status\//.test(path)) return null;
    m = path.match(/^\/([^\/]+)\/?$/);
    if (m) return m[1] === '7name_' ? 'ナナメのX' : 'X（@' + m[1] + '）';
    return 'Xで見る';
  }
  if (host === 'youtube.com' || host === 'youtu.be') {
    if (gpYouTubeIdOf(url)) return '作品の動画（YouTube）';
    m = path.match(/^\/@([^\/]+)/);
    if (m) return m[1] === '7name_' ? 'ナナメのYouTube' : 'YouTube（@' + m[1] + '）';
    return 'YouTubeチャンネル';
  }
  /* BOOTHの表記は「BOOTHで見る」に統一する。
 BOOTHが複数並ぶ作品はデータ側の商品名を添えて「BOOTHで見る（ポストカード）」とし
 （どれが何か分かるように）、他者のショップは「BOOTHで見る（名前）」とする */
  if (host === '7name.booth.pm' || host === 'booth.pm' || /\.booth\.pm$/.test(host)) {
    if (label && label !== 'BOOTH' && label !== 'リンク')
      return 'BOOTHで見る（' + label.replace(/[（(]BOOTH[）)]$/, '') + '）';
    if (host === '7name.booth.pm' || host === 'booth.pm') return 'BOOTHで見る';
    var shop = host.replace('.booth.pm', '');
    var shopNames = {
      'kotira-kanehira': '金平あめ',
      sulawo: 'スラヲ',
      kashinotsukune: '樫野創音',
      'yoru-yonaka': '夜中ヨル',
    };
    return 'BOOTHで見る（' + (shopNames[shop] || shop) + '）';
  }
  if (host === 'naname.fanbox.cc' || host === 'fanbox.cc') return 'FANBOXで読む';
  if (host === 'skeb.jp')
    return /\/works\//.test(path)
      ? 'skebの作品ページ'
      : 'skeb（@' + path.replace(/\//g, '') + '）';
  if (host === 'pixiv.net') {
    var im = ((item && item.desc) || '').match(/イラスト：([^\s　]+)/);
    return im ? im[1] + 'さんのpixiv' : 'pixiv';
  }
  if (host === 'tiktok.com') {
    m = path.match(/^\/@([^\/]+)/);
    return m ? 'TikTok（@' + m[1] + '）' : 'TikTok';
  }
  if (host === 'twitch.tv') return 'Twitch（' + path.replace(/\//g, '') + '）';
  if (host === 'melonbooks.co.jp') return 'メロンブックスで見る';
  if (host === 'amzn.to' || host === 'amazon.co.jp') return 'Amazonで見る';
  if (host === 'open.spotify.com') return 'Spotifyで聴く';
  if (host === 'suzuri.jp') return 'SUZURIで見る';
  if (host === 'dlsite.com') return 'DLsiteで見る';
  if (host === 'linkco.re' || host === 'big-up.style') return '楽曲配信リンク';
  if (host === 'snrec.jp' || host === 'rittor-music.co.jp')
    return 'リットーミュージック公式サイト';
  if (host === 'blog.unasuke.com') return '著者のブログ';
  if (host === 'pjblue.zaiko.io') return 'ZAIKOで見る';
  if (host === 'ost2021.procon-online.net') return 'サウンドトラック公式サイト';
  if (host === 'developer.aiming-inc.com') return '制作事例（Aiming）';
  if (host === 'official.gestaltodin.jp') return '公式サイト';
  if (host === 'piku.page') {
    m = path.match(/^\/@([^\/]+)/);
    return m ? 'piku.page（@' + m[1] + '）' : 'piku.pageで見る';
  }
  if (host === '7name.site')
    return /maurun/i.test(path) ? '『MAURUN』特設サイト' : 'ナナメのサイト';
  if (host === 'foriio.com') return 'foriioで見る';
  if (host === 'webpon.net') return 'webponで見る';
  if (host === 'noir-neo.hatenablog.com') return '紹介ブログ（はてなブログ）';
  if (host === 'cluster.mu') return 'clusterで見る';
  if (host === 'otsukare-babys.github.io') return 'おつかれベイビーズ公式サイト';
  if (label && label !== 'リンク') return label;
  return host || label;
}
function gpDesc(item) {
  /* 説明文はそのまま出す（前後の空白だけ除く）。説明がない作品は空にする。
 大分類や年は上のメタ行に出ているので、重複する文は書かない */
  return (item.desc || '').replace(/^[\s　]+/, '').replace(/[\s　]+$/, '');
}
/* 説明文のクレジット（イラスト：○○ など）はボタンにせず、名前の文字自体にリンクを付ける。
 「イラスト：」の表記はリンクに含めず、別に表示する。
 リンク先は works-data.js の GP_CREDITS（名前とURLの組）で指定する */
var GP_CREDIT_RE =
  /(新衣装イラスト|ベースイラスト|イラスト|ベースモデル|装丁デザイン|音楽|原案|構成|著)：([^\s　]+)/g;
function gpCreditLinks(item) {
  var desc = gpDesc(item);
  var credits = [];
  var m;
  GP_CREDIT_RE.lastIndex = 0;
  while ((m = GP_CREDIT_RE.exec(desc)) !== null)
    credits.push({ label: m[1], name: m[2], index: m.index });
  var pairs = (typeof GP_CREDITS !== 'undefined' && GP_CREDITS[item.id]) || [];
  var usedUrls = {};
  credits.forEach(function (c) {
    var name = c.name.replace(/[。、]+$/, '');
    for (var i = 0; i < pairs.length; i++) {
      if (pairs[i][0] === name) {
        c.url = pairs[i][1];
        usedUrls[c.url] = true;
        break;
      }
    }
  });
  return { credits: credits, usedUrls: usedUrls };
}
function gpRenderDesc(el, item, credit) {
  var desc = gpDesc(item);
  el.textContent = '';
  el.hidden = !desc;
  if (!credit.credits.length) {
    el.textContent = desc;
    return;
  }
  /* 本文はクレジットの手前まで。クレジットは改行して、小さめの文字の別行に置く */
  var first = credit.credits[0];
  var main = desc.slice(0, first.index).replace(/[\s　]+$/, '');
  if (main) el.appendChild(document.createTextNode(main));
  var line = document.createElement('span');
  line.className = 'credit-line';
  el.appendChild(line);
  var pos = first.index;
  credit.credits.forEach(function (c) {
    var name = c.name;
    var tail = '';
    while (/[。、]$/.test(name)) {
      tail = name.slice(-1) + tail;
      name = name.slice(0, -1);
    }
    line.appendChild(document.createTextNode(desc.slice(pos, c.index) + c.label + '：'));
    if (c.url) {
      var url = c.url;
      var a = document.createElement('a');
      a.className = 'credit-link';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = name;
      a.setAttribute(
        'aria-label',
        name + '（' + (url.indexOf('pixiv.net') !== -1 ? 'pixiv' : 'X') + '）',
      );
      line.appendChild(a);
    } else {
      line.appendChild(document.createTextNode(name));
    }
    if (tail) line.appendChild(document.createTextNode(tail));
    pos = c.index + c.label.length + 1 + c.name.length;
  });
  line.appendChild(document.createTextNode(desc.slice(pos)));
}

/* ===== ギャラリー：絞り込みと一覧表示 ===== */
var GP_FILTERS = {
  work: [
    ['all', 'すべて'],
    ['illust', 'イラスト'],
    ['deform', 'デフォルメ'],
    ['live2d', 'Live2D'],
    ['manga', 'マンガ'],
    ['other', 'その他'],
  ],
  /* オリジナルの絞り込み：タグの「オリジナル」は大分類そのものなので入れない。グッズ・同人誌は「同人活動」、配信画面などは「配信活動」で見る */
  original: [
    ['all', 'すべて'],
    ['o-illust', 'イラスト'],
    ['deform', 'デフォルメ'],
    ['live2d', 'Live2D'],
    ['マンガ', 'マンガ'],
    ['まうとこ', '#まうとこ'],
    ['むうほよ', '#むうほよ'],
    ['stream', '配信活動'],
    ['doujin', '同人活動'],
  ],
  fanart: [
    ['all', 'すべて'],
    ['illust', 'イラスト'],
    ['deform', 'デフォルメ'],
    ['manga', 'マンガ'],
  ],
};
/* オリジナル「同人活動」：同人誌とグッズ（合同誌への寄稿も含める） */
function gpIsDoujin(item) {
  return (
    item.id === 'p165' ||
    (item.tags || []).some(function (t) {
      return ['同人誌', 'グッズ'].indexOf(t) >= 0;
    })
  );
}
function gpMatch(item) {
  if (gpSub === 'all') return true;
  var tags = item.tags || [];
  /* デフォルメ・マンガは別枠：イラストの枠には入れない。
 仕事「イラスト」にはアニメーション作品も含める（色分けと同じ判定） */
  if (gpSub === 'deform') return gpKind(item) === 'deform';
  if (gpSub === 'illust') return gpKind(item) === 'illust';
  if (gpSub === 'live2d') return !!GP_LIVE2D[item.id] || tags.indexOf('Live2D') >= 0;
  if (gpSub === 'manga') return gpKind(item) === 'manga';
  if (gpSub === 'other') return gpKind(item) === 'other';
  /* オリジナル「イラスト」：同人活動（同人誌・グッズ）は入れない。
 キービジュアル等の1枚絵は含める */
  if (gpSub === 'o-illust')
    return !gpIsDoujin(item) && (gpKind(item) === 'illust' || /ビジュアル/.test(item.t));
  /* オリジナル「配信活動」：配信画面、ナナメV・新衣装、チャンネルのアイコン、配信企画のイラスト */
  if (gpSub === 'stream') return !!GP_STREAM[item.id];
  if (gpSub === 'doujin') return gpIsDoujin(item);
  return tags.indexOf(gpSub) >= 0;
}
function renderGpSub() {
  gpSubRow.textContent = '';
  var filters = GP_FILTERS[gpTab];
  gpSubRow.hidden = filters.length < 2;
  if (filters.length < 2) return;
  var label = document.createElement('span');
  label.className = 'sub-label';
  label.textContent = '絞り込み';
  gpSubRow.appendChild(label);
  filters.forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = f[1];
    b.setAttribute('aria-pressed', gpSub === f[0] ? 'true' : 'false');
    b.addEventListener('click', function () {
      gpSub = f[0];
      renderGallery();
    });
    gpSubRow.appendChild(b);
  });
}
function renderGallery() {
  renderGpSub();
  /* 時系列順（左上が一番新しい）。月日まで分かるものはその順、年のみのものはその年の最後。
 同じ日付のものは元の並びを保つ */
  var gpVisible = ALL_ITEMS.filter(function (item) {
    return item.cat === gpTab && gpMatch(item);
  })
    .map(function (item, i) {
      return { item: item, i: i };
    })
    .sort(gpNewestFirst)
    .map(function (x) {
      return x.item;
    });
  gpGrid.textContent = '';
  var curYear = null,
    curGrid = null;
  gpVisible.forEach(function (item, i) {
    var y = gpYearNum(item);
    if (y !== curYear) {
      curYear = y;
      var head = document.createElement('div');
      head.className = 'gp-year';
      var hb = document.createElement('b');
      hb.textContent = y ? y + '年' : '年不明';
      head.appendChild(hb);
      gpGrid.appendChild(head);
      curGrid = document.createElement('div');
      curGrid.className = 'gp-grid';
      gpGrid.appendChild(curGrid);
    }
    var kind = gpKind(item);
    var kindLabel = GP_KIND[kind];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gp-item k-' + kind + (item.shape ? ' ' + item.shape : '');
    b.setAttribute('aria-haspopup', 'dialog');
    /* キャプションは1行省略なので、全文はホバーでも分かるようにする */
    b.title = item.t;
    b.setAttribute(
      'aria-label',
      item.t +
        (item.y ? '（' + gpDateLabel(item) + '・' + kindLabel + '）' : '') +
        'を大きく見る',
    );
    var img = document.createElement('img');
    img.className = 'thumb';
    /* 一覧も大きめの画像を使う（小さいサムネイルはガビガビになるため）。遅延読み込み。
 GIFアニメーションの作品はカード状態でも再生する。
 動きを減らす設定では静止画のサムネイルにする */
    var animatedGif =
      item.img &&
      /\.gif$/i.test(item.img) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    img.src = item.noimg
      ? NO_IMAGE
      : animatedGif
        ? item.img
        : item.thumb || 'assets/gallery/' + item.id + '.webp';
    /* posがある作品は、一覧サムネイルで顔が切れないよう表示位置を個別にずらす */
    if (item.pos) img.style.objectPosition = item.pos;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    var cap = document.createElement('span');
    cap.className = 'cap';
    var title = document.createElement('span');
    title.textContent = item.t;
    /* カードのキャプションはタイトルと日付だけ。分類は帯の色で示す */
    var date = document.createElement('small');
    date.textContent = item.y ? gpDateShort(item) : '';
    cap.appendChild(title);
    cap.appendChild(date);
    b.appendChild(img);
    var media = GP_MEDIA[item.id] || [];
    var hasVideo =
      media.some(function (m) {
        return m[0] === 'v' || m[0] === 'y';
      }) || !!gpYouTubeId(item);
    if (hasVideo) {
      var badge = document.createElement('span');
      badge.className = 'gp-badge';
      badge.textContent = '▶ 動画';
      b.appendChild(badge);
      b.setAttribute(
        'aria-label',
        item.t +
          (item.y ? '（' + gpDateLabel(item) + '・' + kindLabel + '）' : '') +
          '、動画あり。大きく見る',
      );
    }
    b.appendChild(cap);
    b.addEventListener('click', function () {
      openGalleryModal(item, b);
    });
    curGrid.appendChild(b);
  });
  /* 並べ直すたびに出現アニメーションの対象にし直す */
  observeFloatItems(gpGrid.querySelectorAll('.gp-item'));
}
document.querySelectorAll('[data-gp-tab]').forEach(function (b) {
  b.addEventListener('click', function () {
    gpTab = b.dataset.gpTab;
    gpSub = 'all';
    document.querySelectorAll('[data-gp-tab]').forEach(function (x) {
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
    renderGallery();
  });
});
