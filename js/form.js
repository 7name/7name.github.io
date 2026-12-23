/* ===== 相談フォーム ===== */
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
        label: '使用用途・媒体（複数選べます）',
        multi: true,
        options: [
          'Web・SNS',
          '音楽・動画（ジャケット、MV、歌ってみたなど）',
          'メインビジュアル（告知・ポスターなど）',
          'ゲーム・カードイラスト',
          '販売用グッズ（アクリルキーホルダーなど）',
          '書籍（表紙・挿絵・カット）',
          '個人鑑賞・私的利用',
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
    note: '配信で使えるイラスト・アニメーションについてはこちらからご覧ください。',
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
        label: 'お披露目用のキービジュアル（ポーズ付き立ち絵）も制作しますか',
        mailLabel: 'お披露目用キービジュアル（ポーズ付き立ち絵）',
        options: [
          'キービジュアルも作りたい',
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
var bSavedByType = {};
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
  '※ お支払いは全額前払い、もしくは着手前・納品前の2回払いとなります。',
  '料金はあくまで目安となります。時期や内容、点数によって変動いたしますので、まずはお気軽にご相談ください。',
];
var PRICE_NOTE_OSHITATE = [
  '※ 商用利用可。著作権譲渡は別途ご相談ください。',
  '※ 修正はラフ段階で3回まで対応します。清書後の軽微な修正は対応いたしますが、大幅な修正・変更は別料金となります。',
  '※ お支払いは全額前払い、もしくは着手前・納品前の2回払いとなります。',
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
      lines.push(
        (group.mailLabel || group.label).replace('（複数選べます）', '') +
          '：' +
          groupValueText(group),
      );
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
      var prevType = bState.type;
      bState[key] = already ? '' : b.dataset.value;
      group.querySelectorAll('button').forEach(function (x) {
        x.setAttribute('aria-pressed', !already && x === b ? 'true' : 'false');
      });
      if (key === 'type') {
        if (prevType)
          bSavedByType[prevType] = { answers: bState.answers, otherTexts: bState.otherTexts };
        var saved = bState.type ? bSavedByType[bState.type] : null;
        bState.answers = saved ? saved.answers : {};
        bState.otherTexts = saved ? saved.otherTexts : {};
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
  bSavedByType = {};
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
