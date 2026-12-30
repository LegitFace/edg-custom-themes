// Smooth scrolling for the mouse wheel. The page is pulled along by a damped spring, so it picks up speed and slows down in one
// movement, however many wheel clicks come in. The game's own version starts and stops on every click, so it steps aside.
const Scroll = (() => {
  const ASIDE = 'data-lenis-prevent-wheel';
  let on = null, box = null, want = 0, at = 0, speed = 0, last = 0, frame = 0, seen = 0, mouse = false;

  const stop = () => { cancelAnimationFrame(frame); frame = 0; box = null; speed = 0; };
  const end = (el) => el.scrollHeight - el.clientHeight;

  // What the wheel would move: the innermost thing under the pointer that can still scroll that way. null leaves it to the browser
  function under(e) {
    const page = document.scrollingElement;
    for (const el of e.composedPath()) {
      if (!(el instanceof Element) || el === document.body || el === page) continue;
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const s = getComputedStyle(el);
      if (!/auto|scroll/.test(s.overflowY)) continue;
      const now = el === box ? want : el.scrollTop;
      if (e.deltaY < 0 ? now > 0.5 : now < end(el) - 0.5) return el;
      if (s.overscrollBehaviorY !== 'auto') return null;
    }
    const locked = [page, document.body].some((el) => /hidden|clip/.test(getComputedStyle(el).overflowY));
    return locked || end(page) < 1 ? null : page;
  }

  function step(t) {
    // Something else moved it: a new page, the scrollbar, a key. Let that win
    if (!box?.isConnected || Math.abs(box.scrollTop - at) > 2) return stop();
    let left = Math.min(0.05, (t - last) / 1000); last = t;
    const pull = on.pull;
    for (; left > 0; left -= 0.004) { const dt = Math.min(left, 0.004); speed += (pull * pull * (want - at) - 2 * pull * speed) * dt; at += speed * dt; }
    if (Math.abs(want - at) < 0.4 && Math.abs(speed) < 12) { box.scrollTop = want; return stop(); }
    box.scrollTop = at;
    frame = requestAnimationFrame(step);
  }

  function wheel(e) {
    if (e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || calm()) return;
    // A wheel click is one big push. A touchpad starts small and is smooth already, so it is left alone for the whole gesture
    const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    if (e.timeStamp - seen > 180) mouse = size >= 40;
    seen = e.timeStamp;
    if (!mouse) return stop();
    const el = under(e);
    if (!el) return;
    e.preventDefault();
    if (el !== box) { stop(); box = el; at = want = el.scrollTop; }
    // Turning round answers at once instead of finishing the old way first
    if ((want - at) * e.deltaY < 0) { want = at; speed = 0; }
    want = Math.max(0, Math.min(end(el), want + Math.sign(e.deltaY) * size * on.distance));
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  }

  // options: { pull, distance } or null for off
  return (options) => {
    if (!options === !on) { on = options; return; }
    on = options; stop();
    document.body.toggleAttribute(ASIDE, !!on);
    if (on) addEventListener('wheel', wheel, { passive: false }); else removeEventListener('wheel', wheel);
  };
})();
