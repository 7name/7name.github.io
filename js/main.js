/* ============================================================
   動き（ギャラリー表示・ポップアウト・相談フォーム・動くカーソルなど）
   作品データは js/works-data.js にあります。
   文章や構成の変更は index.html、見た目は css/style.css です。

   中身の並び（「=====」で検索すると各まとまりへ飛べます）：
   ギャラリーの色分け・日付・リンク表記 → 絞り込みと一覧表示
   → ポップアウト（作品詳細） → ホームの画像表示・コピー
   → 詳細ページの開閉と配信素材デモ → Newsletter
   → 相談文ビルダー → ナビとページ移動
   → 出現アニメーション → 動くマウスカーソル
   ============================================================ */
(function () {
  /* ===== ギャラリー：色分け・日付・並び順・リンク表記 ===== */
  /* ギャラリーの大分類の表示名 */
  var GP_CAT = { work: '仕事', original: 'オリジナル', fanart: 'ファンアート' };
  var gpTab = 'work',
    gpSub = 'all';
  var gpGrid = document.getElementById('gp-grid');
  var gpSubRow = document.getElementById('gp-sub');
  /* 色分けの種類：イラスト=緑／デフォルメ=黄色／Live2D=水色／その他=白（マンガも白）。
   デフォルメはタグがないので、サムネイルで2〜3頭身・マスコット・SDのものをここで指定する */
  /* 金平あめ（w040・p027・p110）とザオ（p026）、ナナメバニー（p002）はデフォルメではない（2026-12-16 本人確認）。ナナメバニーはイラスト（緑） */
  /* 夜十神封魔 変化姿（w009）とアルランディス マスコット（w045）はデフォルメだが、絵は描いておらずLive2Dのみ担当のためデフォルメには入れず、Live2Dだけにする（2026-12-17 本人確認） */
  var GP_DEFORM = {
    p180: 1,
    p091: 1,
    w037: 1,
    w088: 1,
    w113: 1,
    w129: 1,
    w130: 1,
    p022: 1,
    p033: 1,
    p040: 1,
    p054: 1,
    p064: 1,
    p081: 1,
    p089: 1,
    p093: 1,
    p111: 1,
    p117: 1,
    p120: 1,
    p141: 1,
    p157: 1,
    p184: 1,
    p185: 1,
    p186: 1,
    p187: 1,
    p188: 1,
    p189: 1,
    p190: 1,
    p191: 1,
    p192: 1,
    p193: 1,
    p194: 1,
    p195: 1,
    p196: 1,
    p197: 1,
    p198: 1,
  };
  /* オリジナルのLive2D：ナナメVと新衣装（春の新衣装・ナナメV新衣装）。NotionタグにLive2DがないのでIDで指定する */
  var GP_LIVE2D = { p013: 1, p020: 1, p021: 1, p171: 1 };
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
   対応するリンクは、作品のリンクの中でクレジットの並び順に現れるXプロフィール／pixiv
   （キャラクター本人のXより前に並んでいる） */
  var GP_CREDIT_RE =
    /(新衣装イラスト|ベースイラスト|イラスト|ベースモデル|装丁デザイン|音楽|原案|構成|著)：([^\s　]+)/g;
  /* 堕神ハデス（w125）はイラストレーターのリンクがなく、Xはキャラクター本人のものなので付けない */
  var GP_NO_CREDIT_LINK = { w125: true };
  function gpCreditLinks(item) {
    var desc = gpDesc(item);
    var credits = [];
    var m;
    GP_CREDIT_RE.lastIndex = 0;
    while ((m = GP_CREDIT_RE.exec(desc)) !== null)
      credits.push({ label: m[1], name: m[2], index: m.index });
    if (!credits.length) return { credits: [], used: {} };
    /* リンクを付けない作品でも、クレジットの改行・小さい文字は同じにする */
    if (GP_NO_CREDIT_LINK[item.id]) return { credits: credits, used: {} };
    var candidates = [];
    (item.links || []).forEach(function (link, i) {
      var host = '',
        path = '';
      try {
        var u = new URL(link[1]);
        host = u.hostname.replace(/^www\./, '');
        path = u.pathname;
      } catch (e) {}
      var xm = path.match(/^\/([^\/]+)\/?$/);
      if (
        ((host === 'x.com' || host === 'twitter.com' || host === 'mobile.twitter.com') &&
          xm &&
          xm[1] !== '7name_') ||
        host === 'pixiv.net'
      )
        candidates.push(i);
    });
    var used = {};
    credits.forEach(function (c, i) {
      if (i < candidates.length) {
        c.linkIndex = candidates[i];
        used[candidates[i]] = true;
      }
    });
    return { credits: credits, used: used };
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
      if (c.linkIndex != null) {
        var url = item.links[c.linkIndex][1];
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
  /* ナナメバニー（p002）は配信活動には入れない */
  var GP_STREAM = {
    p182: 1,
    p007: 1,
    p013: 1,
    p020: 1,
    p021: 1,
    p059: 1,
    p064: 1,
    p135: 1,
    p151: 1,
    p171: 1,
  };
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
   表紙の元絵などと重複するため、同人活動側だけに出す。キービジュアル等の1枚絵は含める */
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
   GIFアニメーションの作品（#お目覚めナナメ 2026-09-08）はカード状態でも再生する。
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
  /* ===== ポップアウト（作品詳細） ===== */
  /* Gallery ポップアウト：前後移動はなし。他のポップアウトと同じくボタンを置き、大抵は外部リンク（現行サイトの形式） */
  var gModal = document.getElementById('g-modal');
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
      bigVideo.autoplay = true;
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
    gModal.hidden = false;
    document.body.classList.add('modal-open');
    document.getElementById('g-modal-close').focus();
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
    /* XポストとYouTubeはNotionの並び順で出す。動画ファイルは上で出したので除く */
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
    /* Notionの動画ブロックにはないが、リンクにYouTube動画がある作品は今まで通り再生ボタンを出す */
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
      if (credit.used[linkIndex]) return;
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
    gModal.hidden = false;
    document.body.classList.add('modal-open');
    document.getElementById('g-modal-close').focus();
  }
  function closeGalleryModal() {
    gModal.hidden = true;
    setSimpleMode(false);
    document.body.classList.remove('modal-open');
    /* 動画・YouTubeの再生を止める */
    document.getElementById('g-modal-media').textContent = '';
    if (gOpener) gOpener.focus({ preventScroll: true });
  }
  document.getElementById('g-modal-close').addEventListener('click', closeGalleryModal);
  gModal.querySelector('[data-g-close]').addEventListener('click', closeGalleryModal);
  document.addEventListener('keydown', function (e) {
    if (gModal.hidden) return;
    if (e.key === 'Escape') closeGalleryModal();
    else if (simpleList && e.key === 'ArrowLeft') stepSimple(-1);
    else if (simpleList && e.key === 'ArrowRight') stepSimple(1);
  });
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
        try {
          document.execCommand('copy');
          done();
        } catch (e) {
          if (tagNote)
            tagNote.textContent = 'コピーできませんでした。' + text + ' をそのままお使いください。';
        }
        document.body.removeChild(ta);
      }
    });
  });
  /* 参考資料もホームギャラリーと同じく、大きく出して下の「<」「>」で移動できる。
   メイド新衣装の資料は動画（ギャラリー「ナナメV新衣装」と同じもの）。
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

  /* ===== 詳細ページの開閉と配信素材デモ ===== */
  /* Galleryページの開閉（Profile詳細と同じく、戻ると元の位置へ復帰） */
  var galleryMore = document.getElementById('gallery-more');
  var savedGalleryScrollY = 0;
  function openGallery() {
    if (document.body.classList.contains('gallery-open')) {
      cancelPendingWipeSwap();
      openGalleryNow();
      return;
    }
    pageWipe(openGalleryNow);
  }
  function openGalleryNow() {
    if (document.body.classList.contains('anim-open')) {
      savedGalleryScrollY = savedAnimScrollY;
      animMore.setAttribute('aria-expanded', 'false');
    } else if (document.body.classList.contains('profile-open')) {
      savedGalleryScrollY = savedScrollY;
      profileMore.setAttribute('aria-expanded', 'false');
    } else if (!document.body.classList.contains('gallery-open')) {
      savedGalleryScrollY = window.scrollY;
    }
    if (!gpGrid.children.length) renderGallery();
    document.body.classList.remove('profile-open', 'anim-open');
    document.body.classList.add('gallery-open');
    galleryMore.setAttribute('aria-expanded', 'true');
    instantScrollTo(0);
    document.querySelector('[data-gallery-back]').focus({ preventScroll: true });
  }
  function closeGallery() {
    pageWipe(closeGalleryNow);
  }
  function closeGalleryNow() {
    document.body.classList.remove('gallery-open');
    galleryMore.setAttribute('aria-expanded', 'false');
    instantScrollTo(savedGalleryScrollY);
    galleryMore.focus({ preventScroll: true });
  }
  galleryMore.addEventListener('click', openGallery);
  document.querySelectorAll('[data-gallery-back]').forEach(function (b) {
    b.addEventListener('click', closeGallery);
  });

  /* 配信で使えるイラスト・アニメーションのページの開閉（Profile詳細・Galleryと同じく、戻ると元の位置へ復帰） */
  var animMore = document.getElementById('anim-more');
  var savedAnimScrollY = 0;
  /* 戻ったときにフォーカスを返す先（Moreボタン／お問い合わせの「こちらから」） */
  var animReturnFocus = animMore;
  function openAnim() {
    if (document.body.classList.contains('anim-open')) {
      cancelPendingWipeSwap();
      openAnimNow();
      return;
    }
    pageWipe(openAnimNow);
  }
  function openAnimNow() {
    if (document.body.classList.contains('profile-open')) {
      savedAnimScrollY = savedScrollY;
      profileMore.setAttribute('aria-expanded', 'false');
    } else if (document.body.classList.contains('gallery-open')) {
      savedAnimScrollY = savedGalleryScrollY;
      galleryMore.setAttribute('aria-expanded', 'false');
    } else if (!document.body.classList.contains('anim-open')) {
      savedAnimScrollY = window.scrollY;
    }
    document.body.classList.remove('profile-open', 'gallery-open');
    document.body.classList.add('anim-open');
    if (typeof warmPopImages === 'function') warmPopImages();
    animMore.setAttribute('aria-expanded', 'true');
    instantScrollTo(0);
    document.querySelector('[data-anim-back]').focus({ preventScroll: true });
  }
  function closeAnim() {
    pageWipe(closeAnimNow);
  }
  function closeAnimNow() {
    document.body.classList.remove('anim-open');
    animMore.setAttribute('aria-expanded', 'false');
    instantScrollTo(savedAnimScrollY);
    animReturnFocus.focus({ preventScroll: true });
  }
  animMore.addEventListener('click', function () {
    animReturnFocus = animMore;
    openAnim();
  });
  document.querySelector('[data-anim-contact]').addEventListener('click', function () {
    pageWipe(function () {
      document.body.classList.remove('profile-open', 'gallery-open', 'anim-open', 'modal-open');
      profileMore.setAttribute('aria-expanded', 'false');
      galleryMore.setAttribute('aria-expanded', 'false');
      animMore.setAttribute('aria-expanded', 'false');
      setMenu(false);
      try {
        history.replaceState(null, '', '#contact');
      } catch (err) {}
      scrollToSection(document.getElementById('contact'));
    });
  });
  document.querySelectorAll('[data-anim-back]').forEach(function (b) {
    b.addEventListener('click', closeAnim);
  });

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

  var newsModal = document.getElementById('news-modal');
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
    linkEl.removeAttribute('target');
    if (/^https?:/.test(link[0])) {
      linkEl.href = link[0];
      linkEl.rel = 'noopener';
    } else {
      linkEl.removeAttribute('href');
      linkEl.removeAttribute('rel');
    }
    lastOpener = trigger;
    newsModal.hidden = false;
    document.body.classList.add('modal-open');
    document.getElementById('news-modal-close').focus();
  }
  function closeNews() {
    newsModal.hidden = true;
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
    var href = this.getAttribute('href');
    newsModal.hidden = true;
    document.body.classList.remove('modal-open');
    /* ギャラリーは一階層入ったページなので、リンクではなくページを開く（hrefなし＝内部移動） */
    if (!href) {
      e.preventDefault();
      openGallery();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !newsModal.hidden) closeNews();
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
  var toggle = document.getElementById('form-toggle');
  var panel = document.getElementById('form-panel');
  toggle.addEventListener('click', function (e) {
    var open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? '閉じる' : 'ご依頼はこちら！';
    toggle.classList.toggle('cream', open);
    toggle.classList.toggle('yellow', !open);
    if (e.detail > 0) toggle.blur();
  });
  /* ===== 相談文ビルダー ===== */
  /* 相談文ビルダー：作りたいもの（用途）で設問が切り替わり、絵の形・動きなどの技術は設問の中で聞く。
   記入欄はお名前・HP・SNSリンクと、最後のご相談内容。末尾のアンケートは任意で、
   入力されたときだけ相談文に入れる（入力数のカウントにも入れない）。 */
  var BRANCH = {
    イラスト: {
      title: 'イラストの内容',
      placeholder: 'ご相談内容をご記入ください',
      groups: [
        {
          key: 'style',
          label: '使う絵（イラスト／デフォルメ）',
          options: [
            'イラスト（通常頭身）',
            'デフォルメイラスト',
            'イラスト＋デフォルメ両方',
            '未定・相談したい',
          ],
        },
        {
          key: 'use',
          label: '使用用途',
          type: 'text',
          placeholder: '例：記念イラスト、MV用イラスト、グッズ用 など',
        },
        {
          key: 'media',
          label: '使用媒体（複数選べます）',
          multi: true,
          options: [
            'SNS（X、YouTubeなど）',
            '販売用グッズ（アクリルキーホルダーなど）',
            '書籍（表紙）',
            '書籍内カットイラスト',
            '未定',
            'その他',
          ],
        },
        {
          key: 'diff',
          label: '差分（複数選べます）',
          multi: true,
          optional: true,
          options: ['表情差分', 'ポーズ差分', '衣装差分', 'その他差分'],
        },
        {
          key: 'range',
          label: '作画範囲',
          options: ['顔アップ', 'バストアップ', '腰上', '全身', '未定・相談したい'],
        },
        {
          key: 'background',
          label: '背景',
          options: ['背景あり', '簡易背景', '背景なし（透過）', '未定・相談したい'],
        },
      ],
    },
    '配信で使えるイラスト・アニメーション': {
      title: '配信で使えるイラスト・アニメーションの内容',
      note: '詳しくは、こちらからご覧ください。作りたいものをチェックすると詳しい選択肢が出ます。',
      noteLink: { text: 'こちらから', page: 'anim' },
      placeholder: 'ご相談内容をご記入ください',
      groups: [
        {
          key: 'use',
          label: '作りたいもの（複数選べます）',
          type: 'checks',
          categories: [
            {
              key: 'waiting',
              label: '待機画面／ED画面',
              items: ['待機画面', 'ED画面'],
              sub: {
                key: 'style',
                label: '使う絵',
                options: [
                  'デフォルメイラスト',
                  'イラスト（通常頭身）',
                  'イラスト＋デフォルメ両方',
                  '未定・相談したい',
                ],
              },
            },
            {
              key: 'thumbnail',
              label: 'サムネやショートで使えるデフォルメイラスト',
              count: { label: '点数', placeholder: '例：3' },
              detail: {
                label: '差分の詳細（分かれば）',
                placeholder: '差分の内容が分かればご記入ください（例：笑顔・泣き顔・怒り顔）',
              },
            },
            {
              key: 'anim',
              label: 'デフォルメアニメーション',
              itemsLabel: '配信中の画面演出',
              items: ['スパチャ', 'メンバー加入', '初見コメント', 'チャンネル登録', 'その他'],
              textLabel: 'その他の用途',
              placeholder: '使用用途をご記入ください（例：マウスカーソル、離席中 など）',
            },
            {
              key: 'stamp',
              label: 'スタンプ・カスタム絵文字',
              items: ['メンバーシップスタンプ', 'カスタム絵文字', 'その他'],
              count: { label: '点数', placeholder: '例：10' },
              detail: {
                label: '差分の詳細（分かれば）',
                placeholder: '差分の内容が分かればご記入ください（例：笑顔・泣き顔・怒り顔）',
              },
            },
          ],
        },
      ],
    },
    'VTuberデザイン＋お仕立て一式': {
      title: 'お仕立ての内容',
      placeholder: 'ご相談内容をご記入ください',
      groups: [
        {
          key: 'use',
          label: '制作の種類',
          options: ['新規キャラクター制作', '新衣装制作（既存キャラクター）', '未定・相談したい'],
          warnWhen: '新衣装制作（既存キャラクター）',
          warn: '新衣装制作（既存キャラクター）の場合は、制作元のイラストレーター様・モデラー様に正式に許可を得てからご相談ください。',
        },
        {
          key: 'scope',
          label: '依頼範囲',
          options: [
            'デザイン＋原画＋Live2D一式',
            'デザイン＋原画のみ（モデラー別）',
            'デザイン原案のみ',
            '未定・相談したい',
          ],
        },
        {
          key: 'design',
          label: 'デザインの状態',
          options: [
            'まだない（ゼロから考えたい）',
            'イメージはある',
            'デザインは決まっている（資料あり）',
            '未定・相談したい',
          ],
        },
        {
          key: 'diff',
          label: '追加の差分（複数選べます）',
          multi: true,
          optional: true,
          options: [
            '表情差分',
            '髪型差分',
            '衣装差分',
            '小物・アクセサリー差分',
            '腕・ポーズ差分',
            'その他差分',
          ],
        },
        {
          key: 'extra',
          label: '配信で使えるイラスト・アニメーションも一緒に作りますか',
          options: [
            '配信で使えるイラスト・アニメーションも一緒に作りたい',
            'お仕立てのみ',
            '未定・相談したい',
          ],
        },
      ],
    },
    Live2Dモデリング: {
      title: 'Live2Dモデリングの内容',
      note: '※ Live2Dモデリング単体のご依頼は企業様のみお受けしています。デザイン・原画から頼みたい場合（デザイン＋原画のみ、デザイン原案のみも含む）は「VTuberデザイン＋お仕立て一式」を選んでください。',
      placeholder: 'ご相談内容をご記入ください',
      groups: [
        { key: 'use', label: '使用用途', options: ['VTuber用配信モデリング', 'その他'] },
        {
          key: 'mediaOther',
          label: '使用媒体（複数選べます）',
          multi: true,
          options: ['ゲーム・アプリ', '動画・MV', 'その他'],
          showWhen: { key: 'use', values: ['その他'] },
        },
        {
          key: 'kind',
          label: '制作の種類',
          options: [
            'フルスクラッチ',
            '新衣装制作',
            'ブラッシュアップ（バージョンアップ対応）',
            'その他',
          ],
          showWhen: { key: 'use', values: ['VTuber用配信モデリング'] },
        },
        {
          key: 'art',
          label: '原画の有無',
          options: [
            '原画あり（パーツ分け済）',
            '原画あり（パーツ分け未対応）',
            '原画もあわせて依頼したい',
            '未定・相談したい',
          ],
          showWhen: { key: 'use', values: ['VTuber用配信モデリング', 'その他'] },
        },
        {
          key: 'illustrator',
          label: 'イラストレーター様のお名前',
          type: 'text',
          placeholder: '例：〇〇様（原画を描かれた方のお名前）',
          showWhen: { key: 'use', values: ['VTuber用配信モデリング'] },
        },
        {
          key: 'diff',
          label: '表情・衣装などの差分（複数選べます）',
          multi: true,
          optional: true,
          options: [
            '表情差分',
            '髪型差分',
            '衣装差分',
            '小物・アクセサリー差分',
            '腕・ポーズ差分',
            'その他差分',
          ],
          showWhen: { key: 'use', values: ['VTuber用配信モデリング', 'その他'] },
        },
      ],
    },
    その他: {
      title: '相談したいこと',
      placeholder: 'ご相談内容をご記入ください',
      groups: [
        {
          key: 'use',
          label: '相談のテーマ（複数選べます）',
          multi: true,
          options: [
            '配信で使えるイラスト・アニメーションについて',
            'VTuberデザイン＋お仕立て・新衣装について',
            'イラストについて',
            'Live2Dについて',
            'その他',
          ],
        },
        {
          key: 'stage',
          label: '今の段階',
          options: ['企画段階', '内容は決まっている', '見積もりだけ知りたい', '未定'],
        },
      ],
    },
  };
  var DEFAULT_PLACEHOLDER = 'ご相談内容をご記入ください';
  var bState = { type: '', client: '', answers: {}, otherTexts: {}, deadline: '' };
  var bOutput = document.getElementById('b-output');
  var bNote = document.getElementById('b-note');
  var bBranch = document.getElementById('b-branch');
  var bBranchEmpty = document.getElementById('b-branch-empty');
  var bBranchTitle = document.getElementById('b-branch-title');
  var bBranchHint = document.getElementById('b-branch-hint');
  function bVal(id) {
    return document.getElementById(id).value.trim();
  }
  function branchConfig() {
    return BRANCH[bState.type] || null;
  }
  /* 依頼範囲などで不要になる設問は隠し、相談文にも入れない。
   showWhenのある設問は、指定の選択をしたときだけ展開する（例：Live2DはVTuber／その他を選んでから） */
  function isGroupVisible(group) {
    if (group.showWhen && group.showWhen.values.indexOf(bState.answers[group.showWhen.key]) < 0)
      return false;
    return true;
  }
  function updateBranchVisibility() {
    var cfg = branchConfig();
    if (!cfg) return;
    bBranch.querySelectorAll('.b-group').forEach(function (el) {
      var group = cfg.groups.filter(function (g) {
        return g.key === el.dataset.key;
      })[0];
      el.hidden = group ? !isGroupVisible(group) : false;
    });
  }
  function updateSummaries() {
    var cfg = branchConfig();
    if (!cfg) return;
    cfg.groups.forEach(function (group) {
      var wrap = bBranch.querySelector('.b-group[data-key="' + group.key + '"]');
      if (!wrap) return;
      var badge = wrap.querySelector('.b-group-count');
      if (badge) {
        var n = groupCount(group);
        badge.hidden = n < 1;
        badge.textContent = n < 1 ? '' : '計' + n + '点';
      }
      var sum = wrap.querySelector('.b-group-sum');
      if (sum) {
        sum.textContent = groupSummary(group);
        sum.classList.toggle(
          'done',
          groupAnswered(group) && groupSummary(group).indexOf('未') !== 0,
        );
      }
      var warn = wrap.querySelector('.b-warn');
      if (warn) warn.hidden = bState.answers[group.key] !== group.warnWhen;
    });
  }
  function refreshBuilder() {
    updateBranchVisibility();
    updateSummaries();
    renderOutput();
  }
  /* 料金目安は大きな表にせず、02で選んだ項目のものだけを小さく出す（その他・未選択では出さない） */
  var PRICE_HINT = {
    イラスト: '通常頭身3万円〜 ／ デフォルメ 8,000円〜',
    '配信で使えるイラスト・アニメーション':
      'デフォルメイラスト8,000円〜、デフォルメアニメーション15,000円〜',
    'VTuberデザイン＋お仕立て一式':
      'キャラクターデザイン＆原画（パーツ分け込み）10万円〜 + Live2Dモデリング 20万円〜',
    Live2Dモデリング: 'VTuber用配信モデリング 30万円〜 ／ その他 応相談',
  };
  /* 注記は通常（商用利用20%・ラフ段階3回など）、お仕立て一式、Live2Dモデリング専用で切り替える */
  var PRICE_NOTE_DEFAULT = [
    '※ 商用利用（YouTubeやSNSでの利用を除く）は制作料金の20%上乗せとなります。著作権譲渡は別途ご相談ください。',
    '※ 修正はラフ段階で3回まで対応します。清書後の軽微な修正は対応いたしますが、大幅な修正・変更は別料金となります。',
    '料金はあくまで目安となります。時期や内容、点数によって変動いたしますので、まずはお気軽にご相談ください。',
  ];
  var PRICE_NOTE_OSHITATE = [
    '※ 商用利用可。著作権譲渡は別途ご相談ください。',
    '※ 修正はラフ段階で3回まで対応します。清書後の軽微な修正は対応いたしますが、大幅な修正・変更は別料金となります。',
    '料金はあくまで目安となります。時期や内容、点数によって変動いたしますので、まずはお気軽にご相談ください。',
  ];
  var PRICE_NOTE_LIVE2D = [
    '※ 修正は初稿3回まで対応します。大幅な修正・変更は別料金となります。',
    '料金はあくまで目安となります。時期や内容によって変動いたしますので、まずはお気軽にご相談ください。',
  ];
  function updatePriceHint() {
    var text = PRICE_HINT[bState.type] || '';
    document.getElementById('b-price').hidden = !text;
    document.getElementById('b-price-text').textContent = text;
    var lines =
      bState.type === 'Live2Dモデリング'
        ? PRICE_NOTE_LIVE2D
        : bState.type === 'VTuberデザイン＋お仕立て一式'
          ? PRICE_NOTE_OSHITATE
          : PRICE_NOTE_DEFAULT;
    var note = document.getElementById('b-price-note');
    note.textContent = '';
    lines.forEach(function (line, i) {
      if (i > 0) note.appendChild(document.createElement('br'));
      note.appendChild(document.createTextNode(line));
    });
  }
  function renderBranch() {
    updatePriceHint();
    var cfg = branchConfig();
    bBranch.textContent = '';
    bBranchEmpty.hidden = !!cfg;
    bBranchTitle.textContent = '依頼の詳細';
    bBranchHint.textContent = '';
    bBranchHint.hidden = true;
    document.getElementById('b-detail').placeholder = cfg ? cfg.placeholder : DEFAULT_PLACEHOLDER;
    if (!cfg) return;
    if (cfg.note) {
      var note = document.createElement('p');
      note.className = 'b-branch-note';
      /* 説明文の一部（「こちらから」）だけを、配信で使えるイラスト・アニメーションのページへのリンクにする */
      var linkAt = cfg.noteLink ? cfg.note.indexOf(cfg.noteLink.text) : -1;
      if (linkAt >= 0) {
        note.appendChild(document.createTextNode(cfg.note.slice(0, linkAt)));
        var noteLink = document.createElement('a');
        noteLink.className = 'text-link';
        noteLink.href = '#anim-page';
        noteLink.textContent = cfg.noteLink.text;
        noteLink.addEventListener('click', function (e) {
          e.preventDefault();
          animReturnFocus = noteLink;
          openAnim();
        });
        note.appendChild(noteLink);
        note.appendChild(
          document.createTextNode(cfg.note.slice(linkAt + cfg.noteLink.text.length)),
        );
      } else {
        note.textContent = cfg.note;
      }
      bBranch.appendChild(note);
    }
    cfg.groups.forEach(function (group) {
      var wrap = document.createElement('div');
      wrap.className = 'b-group';
      wrap.dataset.key = group.key;
      /* 設問は折りたたまず、枠で囲んだグループとして常時表示する */
      var box = document.createElement('div');
      box.className = 'b-group-box';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-labelledby', 'b-group-title-' + group.key);
      var head = document.createElement('div');
      head.className = 'b-group-head';
      var title = document.createElement('h4');
      title.className = 'b-group-title';
      title.id = 'b-group-title-' + group.key;
      title.textContent = group.label;
      var count = document.createElement('span');
      count.className = 'b-group-count';
      count.hidden = true;
      var sum = document.createElement('span');
      sum.className = 'b-group-sum';
      head.appendChild(title);
      head.appendChild(count);
      head.appendChild(sum);
      var body = document.createElement('div');
      body.className = 'b-group-body';
      box.appendChild(head);
      box.appendChild(body);
      wrap.appendChild(box);
      bBranch.appendChild(wrap);
      if (group.type === 'text') {
        var input = document.createElement('input');
        input.className = 'b-text';
        input.placeholder = group.placeholder || '';
        input.value = bState.answers[group.key] || '';
        input.setAttribute('aria-label', group.label);
        input.addEventListener('input', function () {
          bState.answers[group.key] = input.value.trim();
          refreshBuilder();
        });
        body.appendChild(input);
        return;
      }
      if (group.type === 'checks') {
        if (!bState.answers[group.key]) bState.answers[group.key] = {};
        var state = bState.answers[group.key];
        var checksBox = document.createElement('div');
        checksBox.className = 'b-checks';
        group.categories.forEach(function (cat) {
          if (cat.type === 'check-text') {
            /* チェックしたら入力欄が出る */
            var trow = document.createElement('div');
            trow.className = 'b-check';
            var thead = document.createElement('label');
            thead.className = 'b-check-head';
            var tbox = document.createElement('input');
            tbox.type = 'checkbox';
            tbox.setAttribute('aria-label', cat.label);
            tbox.checked = !!state[cat.key];
            var ttext = document.createElement('span');
            ttext.textContent = cat.label;
            thead.appendChild(tbox);
            thead.appendChild(ttext);
            trow.appendChild(thead);
            var tbody = document.createElement('div');
            tbody.className = 'b-check-body';
            tbody.hidden = !state[cat.key];
            trow.classList.toggle('open', !!state[cat.key]);
            var tinput = document.createElement('input');
            tinput.className = 'b-text';
            tinput.placeholder = cat.placeholder || '';
            tinput.setAttribute('aria-label', cat.label + 'の内容');
            tinput.value = (state[cat.key] && state[cat.key].text) || '';
            tinput.addEventListener('input', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].text = tinput.value;
              refreshBuilder();
            });
            tbody.appendChild(tinput);
            trow.appendChild(tbody);
            tbox.addEventListener('change', function () {
              if (tbox.checked) {
                if (!state[cat.key]) state[cat.key] = { items: [], sub: '', text: '' };
              } else {
                delete state[cat.key];
                tinput.value = '';
              }
              tbody.hidden = !tbox.checked;
              trow.classList.toggle('open', tbox.checked);
              refreshBuilder();
              if (tbox.checked) tinput.focus();
            });
            checksBox.appendChild(trow);
            return;
          }
          var row = document.createElement('div');
          row.className = 'b-check';
          var chead = document.createElement('label');
          chead.className = 'b-check-head';
          var headBox = document.createElement('input');
          headBox.type = 'checkbox';
          headBox.setAttribute('aria-label', cat.label);
          headBox.checked = !!state[cat.key];
          var headText = document.createElement('span');
          headText.textContent = cat.label;
          chead.appendChild(headBox);
          chead.appendChild(headText);
          row.appendChild(chead);
          var cbody = document.createElement('div');
          cbody.className = 'b-check-body';
          cbody.hidden = !state[cat.key];
          row.classList.toggle('open', !!state[cat.key]);
          var items = document.createElement('div');
          items.className = 'b-check-items';
          /* サムネ・ショート用デフォルメのように用途チェックがなく、点数と差分の詳細だけのものもある */
          (cat.items || []).forEach(function (item) {
            var lab = document.createElement('label');
            lab.className = 'b-check-item';
            var cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.setAttribute('aria-label', cat.label + '：' + item);
            cb.checked = !!(state[cat.key] && state[cat.key].items.indexOf(item) >= 0);
            cb.addEventListener('change', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              var arr = state[cat.key].items;
              var idx = arr.indexOf(item);
              if (cb.checked && idx < 0) arr.push(item);
              if (!cb.checked && idx >= 0) arr.splice(idx, 1);
              if (item === 'その他' && otherWrap) otherWrap.hidden = !cb.checked;
              refreshBuilder();
            });
            var tx = document.createElement('span');
            tx.textContent = item;
            lab.appendChild(cb);
            lab.appendChild(tx);
            items.appendChild(lab);
          });
          /* デフォルメアニメーションの中の項目（配信中の画面演出）は、小見出しを付けて分ける */
          if (cat.itemsLabel) {
            var itemsLabel = document.createElement('p');
            itemsLabel.className = 'b-sublabel';
            itemsLabel.textContent = cat.itemsLabel;
            cbody.appendChild(itemsLabel);
          }
          if (cat.items && cat.items.length) cbody.appendChild(items);
          var otherWrap = null,
            otherInput = null;
          if (cat.items && cat.items.indexOf('その他') >= 0) {
            otherWrap = document.createElement('div');
            otherWrap.className = 'b-other';
            var otherLabel = document.createElement('p');
            otherLabel.className = 'b-sublabel';
            otherLabel.textContent = cat.itemsLabel
              ? cat.itemsLabel + '：その他の内容'
              : 'その他の内容';
            otherInput = document.createElement('input');
            otherInput.className = 'b-text';
            otherInput.placeholder = 'その他の内容をご記入ください';
            otherInput.setAttribute('aria-label', cat.label + '：その他の内容');
            otherInput.value = (state[cat.key] && state[cat.key].other) || '';
            otherInput.addEventListener('input', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].other = otherInput.value;
              refreshBuilder();
            });
            otherWrap.appendChild(otherLabel);
            otherWrap.appendChild(otherInput);
            otherWrap.hidden = !(state[cat.key] && state[cat.key].items.indexOf('その他') >= 0);
            cbody.appendChild(otherWrap);
          }
          /* サムネ・ショート用デフォルメとスタンプ・カスタム絵文字のように点数が分かれるものは、
   「点数」の入力欄と、イラストの差分と同じ「差分の詳細」の記入欄をそれぞれ出す */
          var countInput = null,
            countUndecidedBox = null;
          if (cat.count) {
            var countWrap = document.createElement('div');
            countWrap.className = 'b-other';
            var countLabel = document.createElement('p');
            countLabel.className = 'b-sublabel';
            countLabel.textContent = cat.count.label;
            var countRow = document.createElement('div');
            countRow.className = 'b-count-row';
            countInput = document.createElement('input');
            countInput.className = 'b-text';
            countInput.type = 'number';
            countInput.min = '1';
            countInput.step = '1';
            countInput.inputMode = 'numeric';
            countInput.placeholder = cat.count.placeholder || '';
            countInput.setAttribute('aria-label', cat.label + '：' + cat.count.label);
            countInput.value = (state[cat.key] && state[cat.key].count) || '';
            countInput.addEventListener('input', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].count = countInput.value;
              refreshBuilder();
            });
            var countUnit = document.createElement('span');
            countUnit.className = 'b-count-unit';
            countUnit.textContent = '点';
            countRow.appendChild(countInput);
            countRow.appendChild(countUnit);
            /* 点数が決まっていない場合は「未定・相談したい」も選べる（選ぶと数値入力は無効になる） */
            var undecidedLabel = document.createElement('label');
            undecidedLabel.className = 'b-check-item';
            countUndecidedBox = document.createElement('input');
            countUndecidedBox.type = 'checkbox';
            countUndecidedBox.setAttribute('aria-label', cat.label + '：点数は未定・相談したい');
            countUndecidedBox.checked = !!(state[cat.key] && state[cat.key].countUndecided);
            countInput.disabled = countUndecidedBox.checked;
            countUndecidedBox.addEventListener('change', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].countUndecided = countUndecidedBox.checked;
              countInput.disabled = countUndecidedBox.checked;
              refreshBuilder();
            });
            var undecidedText = document.createElement('span');
            undecidedText.textContent = '未定・相談したい';
            undecidedLabel.appendChild(countUndecidedBox);
            undecidedLabel.appendChild(undecidedText);
            countRow.appendChild(undecidedLabel);
            countWrap.appendChild(countLabel);
            countWrap.appendChild(countRow);
            cbody.appendChild(countWrap);
          }
          var detailInput = null;
          if (cat.detail) {
            var detailWrap = document.createElement('div');
            detailWrap.className = 'b-other';
            var detailLabel = document.createElement('p');
            detailLabel.className = 'b-sublabel';
            detailLabel.textContent = cat.detail.label;
            detailInput = document.createElement('input');
            detailInput.className = 'b-text';
            detailInput.placeholder = cat.detail.placeholder || '';
            detailInput.setAttribute('aria-label', cat.label + '：' + cat.detail.label);
            detailInput.value = (state[cat.key] && state[cat.key].detail) || '';
            detailInput.addEventListener('input', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].detail = detailInput.value;
              refreshBuilder();
            });
            detailWrap.appendChild(detailLabel);
            detailWrap.appendChild(detailInput);
            cbody.appendChild(detailWrap);
          }
          /* デフォルメアニメーションの、その他の用途（マウスカーソル・離席中など）の記入欄 */
          var textInput = null;
          if (cat.textLabel) {
            var textWrap = document.createElement('div');
            textWrap.className = 'b-other';
            var textLabel = document.createElement('p');
            textLabel.className = 'b-sublabel';
            textLabel.textContent = cat.textLabel;
            textInput = document.createElement('input');
            textInput.className = 'b-text';
            textInput.placeholder = cat.placeholder || '';
            textInput.setAttribute('aria-label', cat.label + '：' + cat.textLabel);
            textInput.value = (state[cat.key] && state[cat.key].text) || '';
            textInput.addEventListener('input', function () {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
              state[cat.key].text = textInput.value;
              refreshBuilder();
            });
            textWrap.appendChild(textLabel);
            textWrap.appendChild(textInput);
            cbody.appendChild(textWrap);
          }
          if (cat.sub) {
            var subWrap = document.createElement('div');
            subWrap.className = 'b-check-sub';
            var subLabel = document.createElement('p');
            subLabel.className = 'b-sublabel';
            subLabel.textContent = cat.sub.label;
            subWrap.appendChild(subLabel);
            var radios = document.createElement('div');
            radios.className = 'b-radio-items';
            cat.sub.options.forEach(function (opt) {
              var lab = document.createElement('label');
              var rb = document.createElement('input');
              rb.type = 'radio';
              rb.setAttribute('aria-label', cat.sub.label + '：' + opt);
              rb.name = 'b-' + group.key + '-' + cat.key + '-' + cat.sub.key;
              rb.checked = !!(state[cat.key] && state[cat.key].sub === opt);
              rb.addEventListener('change', function () {
                if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
                state[cat.key].sub = opt;
                refreshBuilder();
              });
              var tx = document.createElement('span');
              tx.textContent = opt;
              lab.appendChild(rb);
              lab.appendChild(tx);
              radios.appendChild(lab);
            });
            subWrap.appendChild(radios);
            cbody.appendChild(subWrap);
          }
          row.appendChild(cbody);
          headBox.addEventListener('change', function () {
            if (headBox.checked) {
              if (!state[cat.key]) state[cat.key] = { items: [], sub: '' };
            } else {
              delete state[cat.key];
              items.querySelectorAll('input').forEach(function (x) {
                x.checked = false;
              });
              cbody.querySelectorAll('.b-radio-items input').forEach(function (x) {
                x.checked = false;
              });
              if (otherWrap) otherWrap.hidden = true;
              if (otherInput) otherInput.value = '';
              if (countInput) {
                countInput.value = '';
                countInput.disabled = false;
              }
              if (countUndecidedBox) countUndecidedBox.checked = false;
              if (detailInput) detailInput.value = '';
              if (textInput) textInput.value = '';
            }
            cbody.hidden = !headBox.checked;
            row.classList.toggle('open', headBox.checked);
            refreshBuilder();
          });
          checksBox.appendChild(row);
        });
        body.appendChild(checksBox);
        return;
      }
      if (group.multi) {
        var mitems = document.createElement('div');
        mitems.className = 'b-check-items b-multi-items';
        group.options.forEach(function (opt) {
          var lab = document.createElement('label');
          lab.className = 'b-check-item';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.setAttribute('aria-label', group.label + '：' + opt);
          cb.checked = (bState.answers[group.key] || []).indexOf(opt) >= 0;
          cb.addEventListener('change', function () {
            var arr = bState.answers[group.key] || [];
            var idx = arr.indexOf(opt);
            if (cb.checked && idx < 0) arr.push(opt);
            if (!cb.checked && idx >= 0) arr.splice(idx, 1);
            bState.answers[group.key] = arr;
            syncOther();
            refreshBuilder();
          });
          var tx = document.createElement('span');
          tx.textContent = opt;
          lab.appendChild(cb);
          lab.appendChild(tx);
          mitems.appendChild(lab);
        });
        body.appendChild(mitems);
        var isDiff = group.key === 'diff';
        var hasOther = group.options.indexOf('その他') >= 0;
        if (isDiff || hasOther) {
          var otherWrap = document.createElement('div');
          otherWrap.className = 'b-other';
          var otherLabel = document.createElement('p');
          otherLabel.className = 'b-sublabel';
          otherLabel.textContent = isDiff ? '差分の詳細（分かれば）' : 'その他の内容';
          var otherInput = document.createElement('input');
          otherInput.className = 'b-text';
          otherInput.placeholder = isDiff
            ? '差分の内容・点数が分かればご記入ください（例：表情差分3点、笑顔・泣き顔・怒り顔）'
            : 'その他の内容をご記入ください';
          otherInput.setAttribute('aria-label', group.label + '：' + otherLabel.textContent);
          otherInput.value = bState.otherTexts[group.key] || '';
          otherInput.addEventListener('input', function () {
            bState.otherTexts[group.key] = otherInput.value;
            refreshBuilder();
          });
          otherWrap.appendChild(otherLabel);
          otherWrap.appendChild(otherInput);
          body.appendChild(otherWrap);
          var syncOther = function () {
            var arr = bState.answers[group.key] || [];
            otherWrap.hidden = isDiff ? !arr.length : arr.indexOf('その他') < 0;
          };
          syncOther();
        } else {
          var syncOther = function () {};
        }
        return;
      }
      var chips = document.createElement('div');
      chips.className = 'chips';
      var singleOtherWrap = null;
      if (group.options.indexOf('その他') >= 0) {
        singleOtherWrap = document.createElement('div');
        singleOtherWrap.className = 'b-other';
        var singleOtherLabel = document.createElement('p');
        singleOtherLabel.className = 'b-sublabel';
        singleOtherLabel.textContent = 'その他の内容';
        var singleOtherInput = document.createElement('input');
        singleOtherInput.className = 'b-text';
        singleOtherInput.placeholder = 'その他の内容をご記入ください';
        singleOtherInput.setAttribute('aria-label', group.label + '：その他の内容');
        singleOtherInput.value = bState.otherTexts[group.key] || '';
        singleOtherInput.addEventListener('input', function () {
          bState.otherTexts[group.key] = singleOtherInput.value;
          refreshBuilder();
        });
        singleOtherWrap.appendChild(singleOtherLabel);
        singleOtherWrap.appendChild(singleOtherInput);
        singleOtherWrap.hidden = bState.answers[group.key] !== 'その他';
      }
      group.options.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt;
        b.setAttribute('aria-pressed', bState.answers[group.key] === opt ? 'true' : 'false');
        b.addEventListener('click', function () {
          var already = bState.answers[group.key] === opt;
          bState.answers[group.key] = already ? '' : opt;
          chips.querySelectorAll('button').forEach(function (x) {
            x.setAttribute('aria-pressed', !already && x === b ? 'true' : 'false');
          });
          if (singleOtherWrap) singleOtherWrap.hidden = bState.answers[group.key] !== 'その他';
          refreshBuilder();
        });
        chips.appendChild(b);
      });
      body.appendChild(chips);
      if (singleOtherWrap) body.appendChild(singleOtherWrap);
      if (group.warn) {
        var warn = document.createElement('p');
        warn.className = 'b-warn';
        warn.textContent = '※' + group.warn;
        warn.hidden = bState.answers[group.key] !== group.warnWhen;
        body.appendChild(warn);
      }
    });
    updateBranchVisibility();
    updateSummaries();
  }
  function groupAnswered(group) {
    var cur = bState.answers[group.key];
    if (group.type === 'checks') return !!(cur && Object.keys(cur).length);
    if (group.multi) return group.optional ? true : !!(cur && cur.length);
    return !!cur;
  }
  /* 計◯点：配信で使えるイラスト・アニメーションはチェックした素材の数、差分は選んだ差分の種類の数。
   点数を入力した素材（サムネ・ショート用／スタンプ）は、その点数を数える */
  function groupCount(group) {
    var cur = bState.answers[group.key];
    if (group.type === 'checks') {
      if (!cur) return 0;
      return Object.keys(cur).reduce(function (n, k) {
        var cat = group.categories.filter(function (c) {
          return c.key === k;
        })[0];
        if (cat && cat.type === 'check-text') return n + 1;
        /* デフォルメアニメーションは、画面演出のチェック数＋その他の用途の記入で数える */
        if (cat && cat.textLabel)
          return (
            n +
            (cur[k].items ? cur[k].items.length : 0) +
            (cur[k].text && cur[k].text.trim() ? 1 : 0)
          );
        if (cat && cat.count && cur[k].countUndecided) return n;
        var entered = parseInt(cur[k].count, 10);
        if (cat && cat.count && entered > 0) return n + entered;
        if (cat && cat.count && !(cat.items && cat.items.length)) return n + 1;
        return n + (cur[k].items ? cur[k].items.length : 0);
      }, 0);
    }
    if (group.multi && group.key === 'diff') return cur ? cur.length : 0;
    return 0;
  }
  function groupValueText(group, forSummary) {
    var cur = bState.answers[group.key];
    if (group.type === 'checks') {
      if (!cur || !Object.keys(cur).length) return '（未選択）';
      var items = group.categories
        .filter(function (cat) {
          return cur[cat.key];
        })
        .map(function (cat) {
          var st = cur[cat.key];
          var itemParts = (st.items || []).map(function (it) {
            return it === 'その他' && st.other && st.other.trim()
              ? 'その他（' + st.other.trim() + '）'
              : it;
          });
          /* 画面演出の項目は、デフォルメアニメーションの中の内訳として名前を付けて出す */
          var parts =
            cat.itemsLabel && itemParts.length
              ? [cat.itemsLabel + '：' + itemParts.join('、')]
              : itemParts;
          if (st.text && st.text.trim())
            parts.push(cat.textLabel ? cat.textLabel + '：' + st.text.trim() : st.text.trim());
          var enteredCount = parseInt(st.count, 10);
          if (cat.count && st.countUndecided) parts.push('点数：未定・相談したい');
          else if (cat.count && enteredCount > 0) parts.push('点数：' + enteredCount + '点');
          if (st.detail && st.detail.trim()) parts.push('差分の詳細：' + st.detail.trim());
          if (cat.sub && st.sub) parts.push(cat.sub.label + '：' + st.sub);
          return cat.label + (parts.length ? '（' + parts.join('、') + '）' : '');
        });
      if (forSummary) return items.join('／');
      /* 相談文では素材ごとに改行する（1行に並べると折り返しで境目が分からなくなるため） */
      var n = groupCount(group);
      return (
        '\n' +
        items
          .map(function (s) {
            return '　・' + s;
          })
          .join('\n') +
        (n > 0 ? '\n　（計' + n + '点）' : '')
      );
    }
    if (group.multi) {
      if (!cur || !cur.length) return group.optional ? '差分なし' : '（未選択）';
      var other = (bState.otherTexts[group.key] || '').trim();
      if (group.key === 'diff') {
        var s = cur.join('、');
        if (!forSummary) s += '（計' + cur.length + '点）';
        if (other) s += '（詳細：' + other + '）';
        return s;
      }
      return cur
        .map(function (o) {
          return o === 'その他' && other ? 'その他（' + other + '）' : o;
        })
        .join('、');
    }
    if (cur === 'その他') {
      var singleOther = (bState.otherTexts[group.key] || '').trim();
      return singleOther ? 'その他（' + singleOther + '）' : 'その他';
    }
    return cur || (group.type === 'text' ? '（未記入）' : '（未選択）');
  }
  function groupSummary(group) {
    return groupValueText(group, true);
  }
  function renderOutput() {
    var name = bVal('b-name'),
      url = bVal('b-url'),
      detail = bVal('b-detail'),
      budget = bVal('b-budget'),
      survey = bVal('b-survey');
    var cfg = branchConfig();
    var subjectParts = [];
    if (cfg) {
      cfg.groups.forEach(function (group) {
        if (group.key !== 'use') return;
        var cur = bState.answers[group.key];
        if (group.type === 'checks' && cur)
          subjectParts = subjectParts.concat(
            group.categories
              .filter(function (c) {
                return cur[c.key];
              })
              .map(function (c) {
                return c.label;
              }),
          );
        else if (Array.isArray(cur)) subjectParts = subjectParts.concat(cur);
        else if (cur) subjectParts.push(cur);
      });
      if (
        bState.answers.scope &&
        cfg.groups.some(function (g) {
          return g.key === 'scope';
        })
      )
        subjectParts.push(bState.answers.scope);
    }
    var subject =
      '【ご依頼のご相談】' +
      (bState.type || '（依頼したいもの 未選択）') +
      (subjectParts.length ? '（' + subjectParts.join('、') + '）' : '');
    /* 相談文もフォームと同じ01・02・03で分ける。見出しを足す分、項目ごとの■は外し、
   区切りは空行だけにして詰まって見えないようにする。02は見出しと重なるので値だけ、
   自由記述のご相談内容はラベルの次の行から書く（複数行でも境目が分かるように） */
    var lines = [subject, '', 'ナナメ様', ''];
    lines.push('はじめまして。');
    lines.push('ご依頼のご相談でご連絡しました。', '');
    lines.push('■ 01　クライアント情報');
    lines.push('企業・個人：' + (bState.client || '（未選択）'));
    lines.push('お名前：' + (name || '（未記入）'));
    lines.push('HP・SNSリンク：' + (url || '（未記入）'), '');
    lines.push('■ 02　依頼したいもの');
    lines.push(bState.type || '（未選択）', '');
    lines.push('■ 03　依頼の詳細');
    if (cfg) {
      cfg.groups.filter(isGroupVisible).forEach(function (group) {
        lines.push(group.label.replace('（複数選べます）', '') + '：' + groupValueText(group));
      });
      lines.push('');
    }
    /* 納品希望日は日付か「急ぎではない／未定・相談したい」のどちらか一方 */
    var deadlineDateRaw = bVal('b-deadline-date');
    var deadlineText = bState.deadline;
    if (deadlineDateRaw) {
      var dp = deadlineDateRaw.split('-');
      deadlineText =
        dp.length === 3
          ? parseInt(dp[0], 10) + '年' + parseInt(dp[1], 10) + '月' + parseInt(dp[2], 10) + '日'
          : deadlineDateRaw;
    }
    lines.push('納品希望日：' + (deadlineText || '（未選択）'));
    lines.push('ご予算：' + (budget || '（未記入）'), '');
    lines.push('ご相談内容：');
    lines.push(detail || '（未記入）');
    if (survey) lines.push('', 'きっかけとなった作品：' + survey);
    lines.push('', 'ご検討いただけますと幸いです。よろしくお願いいたします。');
    bOutput.value = lines.join('\n');
    var progress = document.getElementById('b-progress');
    if (!cfg) {
      progress.textContent = 'まず依頼したいものを選択';
      return;
    }
    var visibleGroups = cfg.groups.filter(isGroupVisible);
    var answered = visibleGroups.filter(groupAnswered).length;
    var picked =
      1 +
      answered +
      (bState.client ? 1 : 0) +
      (bState.deadline || deadlineDateRaw ? 1 : 0) +
      (budget ? 1 : 0);
    var total = 1 + visibleGroups.length + 3;
    progress.textContent = picked + ' / ' + total + ' 入力中';
  }
  document.querySelectorAll('[data-group]').forEach(function (group) {
    var key = group.dataset.group;
    group.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var already = bState[key] === b.dataset.value;
        bState[key] = already ? '' : b.dataset.value;
        group.querySelectorAll('button').forEach(function (x) {
          x.setAttribute('aria-pressed', !already && x === b ? 'true' : 'false');
        });
        if (key === 'type') {
          bState.answers = {};
          bState.otherTexts = {};
          renderBranch();
        }
        if (key === 'deadline' && !already) document.getElementById('b-deadline-date').value = '';
        renderOutput();
      });
    });
  });
  ['b-name', 'b-url', 'b-budget', 'b-detail', 'b-survey'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderOutput);
  });
  /* 日付を入れたら「急ぎではない／未定・相談したい」の選択は外す。
   日付入力はブラウザによってinputでなくchangeで知らせる場合があるため両方聞く */
  function onDeadlineDate() {
    if (document.getElementById('b-deadline-date').value) {
      bState.deadline = '';
      document.querySelectorAll('[data-group="deadline"] button').forEach(function (x) {
        x.setAttribute('aria-pressed', 'false');
      });
    }
    renderOutput();
  }
  var deadlineDateInput = document.getElementById('b-deadline-date');
  deadlineDateInput.addEventListener('input', onDeadlineDate);
  deadlineDateInput.addEventListener('change', onDeadlineDate);
  document.querySelectorAll('input[name="b-client"]').forEach(function (r) {
    r.addEventListener('change', function () {
      bState.client = r.value;
      renderOutput();
    });
  });
  renderBranch();
  renderOutput();
  var bCopy = document.getElementById('b-copy');
  bCopy.addEventListener('click', function () {
    function done() {
      bNote.textContent =
        'コピーしました！送り先 amn7name◯gmail.com（◯を@に変えてお送りください。）のメールに貼り付けてください。';
      bCopy.textContent = 'コピーしました！';
      clearTimeout(bCopy._t);
      bCopy._t = setTimeout(function () {
        bCopy.textContent = '相談文をコピーする';
      }, 2400);
    }
    function fallback() {
      bOutput.focus();
      bOutput.select();
      try {
        if (document.execCommand('copy')) done();
        else
          bNote.textContent =
            '自動でコピーできませんでした。相談文を選択したので、そのままコピーしてください。';
      } catch (e) {
        bNote.textContent =
          '自動でコピーできませんでした。相談文を選択したので、そのままコピーしてください。';
      }
    }
    copyText(bOutput.value, done, fallback);
  });
  document.getElementById('b-reset').addEventListener('click', function () {
    bState = { type: '', client: '', answers: {}, otherTexts: {}, deadline: '' };
    document.querySelectorAll('[data-group] button').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    document.querySelectorAll('input[name="b-client"]').forEach(function (r) {
      r.checked = false;
    });
    ['b-name', 'b-url', 'b-budget', 'b-detail', 'b-deadline-date', 'b-survey'].forEach(
      function (id) {
        document.getElementById(id).value = '';
      },
    );
    bNote.textContent = '';
    renderBranch();
    renderOutput();
  });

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

  /* Profile 詳細ページの開閉
   画面の切り替えはページ遷移のように瞬時に行い、
   なめらかスクロール（htmlのscroll-behavior:smooth）を効かせない。
   戻るときは、開く前にいた位置へそのまま復帰する。 */
  var profileMore = document.getElementById('profile-more');
  var savedScrollY = 0;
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
  /* destIdを渡すと、プロフィール詳細のその欄まで移動して開く */
  function openProfile(destId) {
    var dest = typeof destId === 'string' ? destId : null;
    if (document.body.classList.contains('profile-open')) {
      cancelPendingWipeSwap();
      openProfileNow(dest);
      return;
    }
    pageWipe(function () {
      openProfileNow(dest);
    });
  }
  function openProfileNow(destId) {
    if (document.body.classList.contains('anim-open')) {
      savedScrollY = savedAnimScrollY;
      animMore.setAttribute('aria-expanded', 'false');
    } else if (document.body.classList.contains('gallery-open')) {
      savedScrollY = savedGalleryScrollY;
      galleryMore.setAttribute('aria-expanded', 'false');
    } else if (!document.body.classList.contains('profile-open')) {
      savedScrollY = window.scrollY;
    }
    document.body.classList.remove('gallery-open', 'anim-open');
    document.body.classList.add('profile-open');
    profileMore.setAttribute('aria-expanded', 'true');
    var dest = destId ? document.getElementById(destId) : null;
    if (dest) {
      scrollToSection(dest);
      var destHead = dest.querySelector('h3[tabindex]');
      if (destHead) destHead.focus({ preventScroll: true });
    } else {
      instantScrollTo(0);
      document.querySelector('[data-profile-back]').focus({ preventScroll: true });
    }
  }
  function closeProfile() {
    pageWipe(closeProfileNow);
  }
  function closeProfileNow() {
    document.body.classList.remove('profile-open');
    profileMore.setAttribute('aria-expanded', 'false');
    instantScrollTo(savedScrollY);
    profileReturnFocus.focus({ preventScroll: true });
  }
  /* 戻ったときにフォーカスを返す先（Moreボタン） */
  var profileReturnFocus = profileMore;
  profileMore.addEventListener('click', function () {
    profileReturnFocus = profileMore;
    openProfile();
  });
  document.querySelectorAll('[data-profile-back]').forEach(function (b) {
    b.addEventListener('click', closeProfile);
  });
  /* 詳細画面からメニュー等で移動するときも、長いスクロールをせず
   切り替えて目的地へ瞬時に移動する */
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.dataset.home !== undefined) {
        e.preventDefault();
        gModal.hidden = true;
        newsModal.hidden = true;
        var wasDetailHome =
          document.body.classList.contains('profile-open') ||
          document.body.classList.contains('gallery-open') ||
          document.body.classList.contains('anim-open');
        var goHome = function () {
          document.body.classList.remove('profile-open', 'gallery-open', 'anim-open', 'modal-open');
          profileMore.setAttribute('aria-expanded', 'false');
          galleryMore.setAttribute('aria-expanded', 'false');
          animMore.setAttribute('aria-expanded', 'false');
          setMenu(false);
          if (a.blur) a.blur();
          instantScrollTo(0);
        };
        /* 詳細ページから戻るときだけ色面の切り替え。ホーム内ではそのまま上へ */
        if (wasDetailHome) pageWipe(goHome);
        else {
          cancelPendingWipeSwap();
          goHome();
        }
        return;
      }
      if (a.dataset.openPage) {
        e.preventDefault();
        gModal.hidden = true;
        newsModal.hidden = true;
        document.body.classList.remove('modal-open');
        setMenu(false);
        if (a.blur) a.blur();
        if (a.dataset.openPage === 'profile') openProfile();
        else if (a.dataset.openPage === 'gallery') openGallery();
        else if (a.dataset.openPage === 'anim') openAnim();
        return;
      }
      var hash = a.dataset.nav;
      if (hash === '#profile-page') {
        e.preventDefault();
        return;
      }
      if (hash === '#anim-page') {
        e.preventDefault();
        gModal.hidden = true;
        newsModal.hidden = true;
        document.body.classList.remove('modal-open');
        setMenu(false);
        if (a.blur) a.blur();
        openAnim();
        return;
      }
      if (!hash || hash.charAt(0) !== '#') return;
      var target = hash.length > 1 ? document.querySelector(hash) : null;
      if (!target) return;
      var wasDetail =
        document.body.classList.contains('profile-open') ||
        document.body.classList.contains('gallery-open') ||
        document.body.classList.contains('anim-open');
      if (!wasDetail) {
        /* ホーム内（News・Contactなど）はなめらかにスクロールする。
   色面遷移の予約が残っていたら取り消す。残したままだと、Newsへ移動した直後に
   前の予約（Profile詳細を開く等）が発火して上書きしてしまう */
        e.preventDefault();
        cancelPendingWipeSwap();
        gModal.hidden = true;
        newsModal.hidden = true;
        document.body.classList.remove('modal-open');
        setMenu(false);
        if (a.blur) a.blur();
        try {
          history.replaceState(null, '', hash);
        } catch (err) {}
        smoothScrollToSection(target);
        return;
      }
      e.preventDefault();
      gModal.hidden = true;
      newsModal.hidden = true;
      var goTarget = function () {
        document.body.classList.remove('profile-open', 'gallery-open', 'anim-open', 'modal-open');
        profileMore.setAttribute('aria-expanded', 'false');
        galleryMore.setAttribute('aria-expanded', 'false');
        animMore.setAttribute('aria-expanded', 'false');
        setMenu(false);
        if (a.blur) a.blur();
        try {
          history.replaceState(null, '', hash);
        } catch (err) {}
        scrollToSection(target);
      };
      /* 詳細ページから戻るときは色面の切り替えで覆ってから移動する */
      pageWipe(goTarget);
    });
  });

  /* ポップアウト表示中はTabの移動先をポップアウトの中に留める */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var modal = !gModal.hidden ? gModal : !newsModal.hidden ? newsModal : null;
    if (!modal) return;
    var items = modal.querySelectorAll('button,a[href]');
    if (!items.length) return;
    var first = items[0],
      last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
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
   黄色が抜け終わるのは遅れ.09秒＋.60秒＝約.69秒（少し早めに緑を追いかける。遅れを少し縮めて、切り替えの瞬間の黄色の面積を気持ち増やしてある）。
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
})();
/* ===== 動くマウスカーソル ===== */
/* 動くマウスカーソル：GIF画像をマウスに追従させる。
   タッチ端末（hover不可・粗いポインタ）では何もしない */
(function () {
  var mq = window.matchMedia('(hover:hover) and (pointer:fine)');
  var img = null,
    rafId = 0,
    lastX = 0,
    lastY = 0,
    visible = false;
  var textSel =
    'textarea,input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]),[contenteditable="true"]';
  function render() {
    rafId = 0;
    if (!img) return;
    /* 矢印の先端は画像の左上から約1pxの位置にあるので、その分ずらしてクリック位置に合わせる */
    img.style.transform = 'translate3d(' + (lastX - 1) + 'px,' + (lastY - 1) + 'px,0)';
    img.style.opacity = visible ? '1' : '0';
  }
  function queue() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }
  function onMove(e) {
    if (e.pointerType && e.pointerType === 'touch') {
      visible = false;
      queue();
      return;
    }
    lastX = e.clientX;
    lastY = e.clientY;
    /* 文字入力欄・日付入力の上では追従画像を隠し、通常のカーソルに戻す（CSS側） */
    visible = !(e.target && e.target.closest && e.target.closest(textSel));
    queue();
  }
  function onLeave() {
    visible = false;
    queue();
  }
  function enable() {
    if (img) return;
    img = document.createElement('img');
    img.className = 'cursor-follower';
    img.src = 'assets/cursor@2x.gif';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.draggable = false;
    document.body.appendChild(img);
    document.documentElement.classList.add('cursor-follow-on');
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
  }
  function disable() {
    if (!img) return;
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerdown', onMove);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('blur', onLeave);
    document.documentElement.classList.remove('cursor-follow-on');
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    visible = false;
    img.remove();
    img = null;
  }
  function sync() {
    if (mq.matches) enable();
    else disable();
  }
  if (mq.addEventListener) mq.addEventListener('change', sync);
  sync();
})();
