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
    var el = document.createElement('img');
    img = el;
    el.className = 'cursor-follower';
    el.alt = '';
    el.setAttribute('aria-hidden', 'true');
    el.draggable = false;
    el.onload = function () {
      if (img !== el) return;
      document.documentElement.classList.add('cursor-follow-on');
      queue();
    };
    el.onerror = function () {
      if (img !== el) return;
      disable();
    };
    el.src = 'assets/cursor@2x.gif';
    var openPop = document.querySelector('dialog[open]');
    (openPop || document.body).appendChild(el);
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
  window.moveCursorFollower = function (parent) {
    if (img && parent) parent.appendChild(img);
  };
  function sync() {
    if (mq.matches) enable();
    else disable();
  }
  if (mq.addEventListener) mq.addEventListener('change', sync);
  sync();
})();
