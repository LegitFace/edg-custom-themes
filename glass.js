// Whether the player wants less movement. The game's own Reduced motion setting wins over the device's.
const calm = () => document.documentElement.classList.contains('reduce-motion') || (matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-on'));

// Liquid glass: works out how a rounded, bevelled sheet of glass bends light, and hands that to the browser as a filter for
// whatever is behind the element. Bending the page behind something with an SVG filter is a Chromium-only feature.
const Glass = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  // Sections are bent too. They are big, so their lens map is kept small: the map's size is what costs time, not the bending.
  const BARS = '#header, #nav, .top-right, .dm-btn, .dropdown, .dm-panel, .modal, .toast', SHEETS = '.sec, .panel, .rank-list, .table-wrap, html:is([data-edg-hero="on"], [data-edg-home="dashboard"], [data-edg-home="slim"]) .hero', SECTIONS = `${SHEETS}, .hero-pack .btn`;
  let on = null, host = null, serial = 0, queued = 0;
  const made = new Map(), watched = new Set();

  // How far a ray going straight down is pushed inward, from the rim (0) to the flat middle (1). Squircle bevel, Snell's law, glass at 1.5.
  const curve = Array.from({ length: 129 }, (_, i) => {
    const t = Math.max(i / 128, 0.004), height = (x) => (1 - (1 - x) ** 4) ** 0.25;
    const slope = (height(Math.min(1, t + 0.002)) - height(Math.max(0, t - 0.002))) / 0.004;
    const into = Math.atan(slope), inside = Math.asin(Math.sin(into) / 1.5);
    return Math.tan(into - inside) * (0.6 + height(t));
  });
  const most = Math.max(...curve);

  // These pictures are read straight back, which is slow from the graphics card
  const CPU = { willReadFrequently: true };
  // Visits every pixel of the curved edge: how far in it is, which way is out, and where it sits. part: draw only this piece
  function edges(w, h, r, edge, q, paint, [left, top, wide, high] = [0, 0, w, h]) {
    const W = Math.max(1, Math.round(wide * q)), H = Math.max(1, Math.round(high * q)), canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = canvas.getContext('2d', CPU), image = g.createImageData(W, H), reach = Math.max(edge, r);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = left + (x + 0.5) / q, py = top + (y + 0.5) / q;
      if (px > reach && px < w - reach && py > reach && py < h - reach) { x = Math.max(x, Math.floor((w - reach - left) * q) - 1); continue; }
      const qx = Math.abs(px - w / 2) - (w / 2 - r), qy = Math.abs(py - h / 2) - (h / 2 - r);
      const corner = qx > 0 && qy > 0, len = corner ? Math.hypot(qx, qy) || 1 : 1, d = r - (corner ? len : Math.max(qx, qy));
      if (d < -1 || d > edge) continue;
      const nx = (corner ? qx / len : qx > qy ? 1 : 0) * Math.sign(px - w / 2), ny = (corner ? qy / len : qx > qy ? 0 : 1) * Math.sign(py - h / 2);
      paint(image.data, (y * W + x) * 4, d, nx, ny, px / w);
    }
    g.putImageData(image, 0, 0);
    return canvas;
  }
  const small = (w, h, most) => Math.min(most, Math.sqrt(9e5 / (w * h)));

  // Red and green say how far to bend, blue says how much of the clear, bent edge shows over the frosted middle
  function lens(w, h, r, edge) {
    // A lens needs no fine detail, and a big map is what makes the browser slow
    const q = Math.min(1, Math.sqrt((w * h > 1e5 ? 6e4 : 9e5) / (w * h))), at = (d) => { const t = Math.min(1, Math.max(0, d) / edge), fade = Math.min(1, (1 - t) * 1.9); return [t < 1 ? curve[Math.round(t * 128)] / most : 0, fade * fade * (3 - 2 * fade)]; };
    if (edge <= r) {
      const bent = edges(w, h, r, edge, q, (data, i, d, nx, ny) => { const [push, show] = at(d); data[i] = 128 - nx * push * 127; data[i + 1] = 128 - ny * push * 127; data[i + 2] = 255 * show; data[i + 3] = 255; });
      const flat = bent.getContext('2d');
      flat.globalCompositeOperation = 'destination-over'; flat.fillStyle = 'rgb(128,128,0)'; flat.fillRect(0, 0, bent.width, bent.height);
      return bent.toDataURL();
    }
    // An edge wider than the corner is round: bend each direction by itself, or the two sides meet in a visible crease
    const W = Math.max(1, Math.round(w * q)), H = Math.max(1, Math.round(h * q)), canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = canvas.getContext('2d', CPU), image = g.createImageData(W, H);
    const line = (n, size) => Array.from({ length: n }, (_, i) => { const p = (i + 0.5) / q, near = p < size / 2, [push, show] = at(near ? p : size - p); return [near ? push : -push, show]; });
    const xs = line(W, w), ys = line(H, h);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { image.data[i] = 128 + xs[x][0] * 127; image.data[i + 1] = 128 + ys[y][0] * 127; image.data[i + 2] = 255 * Math.max(xs[x][1], ys[y][1]); image.data[i + 3] = 255; }
    g.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  // A hairline of light from the top left: strongest where the edge faces it, fading along each side, and leaving through the far corner
  function rim(w, h, r, power = 0.8, deep = 8) {
    const key = `rim ${w}x${h}x${r}x${power}x${deep}`;
    if (made.has(key)) return made.get(key);
    deep = Math.min(deep, w / 2, h / 2);
    // Only the edge is drawn: four strips for anything big, since a picture the size of a whole section takes far longer.
    // The sides (true) look the same all the way down, so one row of them is stretched
    const band = Math.ceil(Math.max(deep, r)), q = small(w, band * 4, Math.max(1, devicePixelRatio)), pieces = h > band * 3 && w > band * 3 ? [[0, 0, w, band], [0, h - band, w, band], [0, band, band, h - band * 2, true], [w - band, band, band, h - band * 2, true]] : [[0, 0, w, h]];
    made.set(key, pieces.map((part) => `url(${edges(w, h, r, deep, q, (data, i, d, nx, ny, along) => {
      const facing = -0.5 * nx - 0.866 * ny, lit = Math.abs(facing) ** 1.4 * (facing > 0 ? 0.2 + 0.8 * (1 - along) ** 1.6 : 0.12 + 0.68 * along ** 1.6);
      const line = Math.max(0, 1 - Math.abs(d - 0.5) / 0.85), glow = Math.max(0, 1 - Math.max(0, d) / deep) ** 2 * (d > 0);
      data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = 255 * Math.min(1, (line * (0.1 + lit * 0.85) + glow * lit * 0.16) * on.shine * power);
    }, part[4] ? [part[0], h / 2, part[2], 1] : part).toDataURL()}) ${part[0]}px ${part[1]}px / ${part[2]}px ${part[3]}px no-repeat`).join(', '));
    return made.get(key);
  }

  // One filter per size and shape, shared by everything that matches
  // kind: 'pill' is clear glass, 'sheet' a big section with a wide edge, anything else a bar, pop-up or button
  function filter(w, h, r, kind = 'bar') {
    const key = `${w}x${h}x${r} ${kind}`, clear = kind === 'pill', sheet = kind === 'sheet';
    if (made.has(key)) return made.get(key);
    if (made.size > 80) {
      const used = new Set([...watched].flatMap((el) => ['--glass', '--rim', '--pill-glass', '--pill-rim'].map((n) => el.style.getPropertyValue(n))));
      for (const [k, v] of made) if (!used.has(v)) { made.delete(k); host.querySelector(`[id="${v.slice(5, -1)}"]`)?.remove(); }
    }
    const id = `edg-glass-${++serial}`, edge = Math.min(clear ? 9 : on.edge * (sheet ? 2 : 1), w / 2, h / 2), k = edge * on.bend * (clear ? 1.4 : (sheet ? 1.6 : 1.1) + 2.4 * on.bend), fringe = clear || sheet ? 0 : on.fringe;
    const move = (scale, to) => `<feDisplacementMap in="near" in2="map" scale="${scale.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="${to}"/>`;
    const only = (row, from, to) => `<feColorMatrix in="${from}" type="matrix" values="${[0, 1, 2].map((n) => (n === row ? [0, 1, 2].map((c) => +(c === n)).join(' ') : '0 0 0') + ' 0 0').join(' ')} 0 0 0 1 0" result="${to}"/>`;
    // Real glass bends blue a little more than red, which gives the coloured fringe
    const body = fringe ? [0, 1, 2].map((c) => move(k * (1 + fringe * (c - 1) * 0.22), `m${c}`) + only(c, `m${c}`, `c${c}`)).join('') + '<feBlend in="c0" in2="c1" mode="screen" result="c01"/><feBlend in="c01" in2="c2" mode="screen" result="bent"/>' : move(k, 'bent');
    // The middle is frosted so nothing behind it competes with the text; only the curved edge stays clear
    host.insertAdjacentHTML('beforeend', `<filter xmlns="${NS}" id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${lens(w, h, r, edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feGaussianBlur in="SourceGraphic" stdDeviation="${clear ? 0.4 : Math.min(sheet ? 0.5 : 0.8, on.frost)}" result="near"/>${body}
      ${clear ? '' : `<feColorMatrix in="map" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0" result="where"/><feComposite in="bent" in2="where" operator="in" result="edge"/><feGaussianBlur in="SourceGraphic" stdDeviation="${on.frost && !sheet ? on.frost + 3 : on.frost}" edgeMode="duplicate" result="far"/><feMerge result="all"><feMergeNode in="far"/><feMergeNode in="edge"/></feMerge><feColorMatrix in="all" type="saturate" values="1.3"/>`}</filter>`);
    made.set(key, `url(#${id})`);
    return made.get(key);
  }
  const put = (el, name, value) => { if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value); };

  const radius = (el, w, h) => Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2));

  function fit(el) {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!on || w < 8 || h < 8) return;
    const r = radius(el, w, h), sheet = el.matches(SHEETS);
    put(el, '--glass', filter(w, h, r, sheet ? 'sheet' : 'bar'));
    // On a plain background sections barely have an edge, so they stay behind what floats. Over a picture they are glass too
    put(el, '--rim', sheet ? (on.picture ? rim(w, h, r, 1, on.edge) : rim(w, h, r, 0.28)) : rim(w, h, r, el.matches('.btn') ? 0.55 : 0.8));
    if (el.id === 'nav') select(el);
  }

  // The selected tab is one drop of glass that flows between tabs: the edge in front springs ahead and the one behind catches up
  let drop = null;
  const SIDES = ['left', 'top', 'right', 'bottom'];
  function flow(from, to) {
    const now = from.map((s) => ({ ...s })), path = [now.map((s) => ({ ...s }))], dt = 1 / 240;
    const ahead = SIDES.map((_, i) => { const way = Math.sign(to[i % 2] + to[i % 2 + 2] - from[i % 2].at - from[i % 2 + 2].at); return way && (i < 2) === (way < 0); });
    for (let step = 1; step < 240; step++) {
      now.forEach((s, i) => { const f = ahead[i] ? 23 : 15; s.v += (f * f * (to[i] - s.at) - 2 * (ahead[i] ? 0.72 : 0.86) * f * s.v) * dt; s.at += s.v * dt; });
      if (step % 4) continue;
      path.push(now.map((s) => ({ ...s })));
      if (now.every((s, i) => Math.abs(s.at - to[i]) < 0.15 && Math.abs(s.v) < 4)) break;
    }
    path.push(to.map((at) => ({ at, v: 0 })));
    return path;
  }
  function select(nav) {
    const tab = nav.querySelector('a[aria-current=page]'), w = tab?.offsetWidth, h = tab?.offsetHeight;
    if (!w || !h || tab.offsetParent !== nav) { nav.removeAttribute('data-edg-drop'); drop?.move?.cancel(); drop = null; return; }
    const to = [tab.offsetLeft, tab.offsetTop, tab.offsetLeft + w, tab.offsetTop + h], r = radius(tab, w, h), old = drop?.nav === nav ? drop : null;
    put(nav, '--pill-glass', filter(w, h, r, 'pill')); put(nav, '--pill-rim', rim(w, h, r));
    if (old && String(old.to) === String(to)) return;
    const at = old && old.move?.playState === 'running' ? old.path[Math.min(old.path.length - 1, Math.round(old.move.currentTime / 1000 * 60))] : old?.to.map((x) => ({ at: x, v: 0 }));
    old?.move?.cancel();
    ['--pill-x', '--pill-y', '--pill-w', '--pill-h'].forEach((n, i) => put(nav, n, `${[to[0], to[1], w, h][i]}px`)); put(nav, '--pill-r', `${r}px`);
    nav.setAttribute('data-edg-drop', '');
    drop = { nav, tab, to, path: [] };
    // Moving to another tab flows; the menu itself changing shape does not
    if (!at || old.tab === tab || !on.motion || calm()) return;
    const path = drop.path = flow(at, to);
    const frames = path.map((p) => {
      const speed = Math.hypot(p[0].v + p[2].v, p[1].v + p[3].v) / 2, lift = 1 + 0.13 * Math.min(1, speed / 700);
      // Long jumps would smear it across the whole menu, so the stretch levels off
      const size = [w, h].map((full, i) => { const more = p[i + 2].at - p[i].at - full; return full + (more > 0 ? full * 0.5 * Math.tanh(more / full / 0.5) : more); });
      const slim = 1 - 0.1 * Math.min(1, Math.abs(size[0] / w - 1) + Math.abs(size[1] / h - 1)), across = Math.abs(to[0] - at[0].at) > Math.abs(to[1] - at[1].at);
      const sx = size[0] / w * (across ? 1 : lift * slim), sy = size[1] / h * (across ? lift * slim : 1);
      const mid = [0, 1].map((i) => { const forward = to[i] >= at[i].at; return forward ? p[i + 2].at - size[i] / 2 : p[i].at + size[i] / 2; });
      return { transform: `translate(${(mid[0] - to[0] - w / 2).toFixed(2)}px, ${(mid[1] - to[1] - h / 2).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` };
    });
    // Movement only, so it stays smooth while the next page is loading. The lens is on just for the trip, to leave the label crisp after
    const move = drop.move = nav.animate(frames, { duration: (path.length - 1) / 60 * 1000, pseudoElement: '::after' });
    nav.setAttribute('data-edg-drop', 'moving');
    move.onfinish = () => nav.setAttribute('data-edg-drop', '');
  }
  // A new size is fitted before it is ever shown. Something that keeps changing, such as a window being dragged, is fitted when it stops
  const recent = new WeakMap(), later = new Set();
  let settle = 0;
  const sizes = new ResizeObserver((list) => {
    const now = performance.now();
    for (const { target } of list) {
      const was = recent.get(target), run = was && now - was.at < 90 ? was.run + 1 : 0;
      recent.set(target, { at: now, run });
      if (run < 4) fit(target); else later.add(target);
    }
    if (!later.size) return;
    clearTimeout(settle); settle = setTimeout(() => { for (const el of later) fit(el); later.clear(); }, 90);
  });
  function scan() {
    queued = 0;
    if (!on) return;
    for (const el of watched) if (!el.isConnected) { sizes.unobserve(el); watched.delete(el); }
    for (const el of document.querySelectorAll(on.all ? `${BARS}, ${SECTIONS}` : BARS)) if (!watched.has(el)) {
      watched.add(el); sizes.observe(el, { box: 'border-box' }); fit(el);
      // Glass that loads into something still fading in would stay off until the fade is over
      for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) for (const a of up.getAnimations()) if (a.id === 'edg-fade') a.finish();
    }
    const nav = document.getElementById('nav');
    if (nav) select(nav);
  }
  const changes = new MutationObserver(() => { queued ||= requestAnimationFrame(scan); });

  // What to fade so that a page fades: everything on the glass, never the glass. A faded parent switches off the glass inside it
  const layers = (el) => {
    if (!on?.all || el.matches('.btn') || !(el.matches(SHEETS) || el.querySelector(SECTIONS))) return [el];
    return [...el.children].flatMap(layers);
  };
  const fade = (el, opacity, timing) => { for (const part of layers(el)) part.animate({ opacity }, { ...timing, id: 'edg-fade' }); };

  return Object.assign((options) => {
    if (JSON.stringify(options) === JSON.stringify(on) && host?.isConnected) { for (const el of watched) fit(el); return; }
    on = options;
    changes.disconnect(); sizes.disconnect(); made.clear();
    for (const el of watched) { for (const name of [...el.style]) if (/^--(glass|rim|pill)/.test(name)) el.style.removeProperty(name); el.removeAttribute('data-edg-drop'); }
    drop?.move?.cancel(); drop = null;
    watched.clear(); host?.remove(); host = null;
    if (!on) return;
    host = document.createElementNS(NS, 'svg');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
    document.body.append(host);
    changes.observe(document.body, { childList: true, subtree: true, attributeFilter: ['aria-current'] });
    scan();
  }, { fade });
})();
