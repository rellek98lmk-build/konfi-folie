(() => {
  const W = 1920, H = 1080;
  const TITLE_FONT = '"Modern Love","Caveat Brush",cursive';
  const BODY_FONT = '"Arial Nova Cond","Archivo Narrow","Arial Narrow",Arial,sans-serif';

  // Farbpalette der Vorlage (Hintergrundfarben der Beispielfolien: Akzentfarbe, Helligkeit 50 %)
  function halfLum(hex) {
    let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    l *= .5;
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2/3 ? p + (q - p) * (2/3 - t) * 6 : p; };
    const to = v => Math.round(v * 255).toString(16).padStart(2, '0');
    return '#' + [f(h + 1/3), f(h), f(h - 1/3)].map(to).join('');
  }
  const PALETTE = [
    { name: 'Grün', c: halfLum('#3FB96C') },
    { name: 'Bordeaux', c: halfLum('#E62B59') },
    { name: 'Blau', c: '#002060' },
    { name: 'Senfgelb', c: '#D1971A' },
    { name: 'Lila', c: halfLum('#8039C1') },
  ];

  const state = { layout: LAYOUTS[0], color: PALETTE[0].c, img: null };
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');

  const paper = new Image();
  paper.src = 'assets/paper.jpg';
  paper.onload = render;

  function wrap(c, text, maxW) {
    const out = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const t = line ? line + ' ' + word : word;
        if (line && c.measureText(t).width > maxW) { out.push(line); line = word; } else line = t;
      }
      out.push(line);
    }
    return out;
  }

  function drawText(c, l, name, quote) {
    const align = l.align;
    c.textAlign = align;
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#fff';
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.shadowOffsetX = 2; c.shadowOffsetY = 3;
    const M = 80;
    const clamp = b => { const x0 = Math.max(b[0], M), y0 = Math.max(b[1], M), x1 = Math.min(b[0] + b[2], W - M), y1 = Math.min(b[1] + b[3], H - M); return [x0, y0, x1 - x0, y1 - y0]; };
    const ax = b => align === 'right' ? b[0] + b[2] : b[0];

    const GAP = 45;
    const bodyBox = clamp(l.body);
    const titleBottom = bodyBox[1] - GAP;

    // Überschrift: Vorlage 60 pt (V1) / 54 pt (V2) -> bei 1920 px Breite 2 px pro pt
    // Fester Abstand zum Konfispruch; bei Umbruch erweitert sich der Name nach oben
    {
      const b = clamp(l.title), size0 = (l.variant === 1 ? 60 : 54) * 2;
      const maxH = Math.max(60, titleBottom - M);
      let lines = name.trim().split('\n').map(s => s.trim()).filter(Boolean);
      if (lines.length === 1) { const w = lines[0].split(/\s+/); if (w.length > 1) lines = [w[0], w.slice(1).join(' ')]; }
      let size = size0, lh;
      for (; size > 30; size -= 2) {
        c.font = `${size}px ${TITLE_FONT}`;
        lh = size * 1.05;
        const wrapped = lines.flatMap(s => wrap(c, s, b[2]));
        if (wrapped.length * lh <= maxH && wrapped.every(s => c.measureText(s).width <= b[2])) { lines = wrapped; break; }
      }
      c.font = `${size}px ${TITLE_FONT}`;
      const top = titleBottom - lines.length * lh;
      lines.forEach((s, i) => c.fillText(s, ax(b), top + size * 0.9 + i * lh));
    }
    // Konfispruch: Vorlage 28 pt -> 56 px
    {
      const b = bodyBox;
      let size = 56, lines, lh;
      for (; size >= 20; size -= 2) {
        c.font = `${size}px ${BODY_FONT}`;
        lh = size * 1.25;
        lines = wrap(c, quote.trim(), b[2]);
        if (lines.length * lh <= b[3]) break;
      }
      lines.forEach((s, i) => c.fillText(s, ax(b), b[1] + size * 0.95 + i * lh));
    }
    c.shadowColor = 'transparent';
  }

  function makeDemoImg() {
    const o = document.createElement('canvas'); o.width = 480; o.height = 360;
    const g = o.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#5d6b7d'); sky.addColorStop(.52, '#d88c6a'); sky.addColorStop(.72, '#f5c77e'); sky.addColorStop(1, '#3b332b');
    g.fillStyle = sky; g.fillRect(0, 0, 480, 360);
    const sun = g.createRadialGradient(210, 210, 10, 210, 210, 160);
    sun.addColorStop(0, 'rgba(255,248,215,.95)'); sun.addColorStop(.4, 'rgba(255,190,110,.45)'); sun.addColorStop(1, 'rgba(255,150,80,0)');
    g.fillStyle = sun; g.fillRect(0, 0, 480, 360);
    g.fillStyle = '#473c33'; g.beginPath(); g.moveTo(0, 255); g.quadraticCurveTo(160, 238, 480, 260); g.lineTo(480, 360); g.lineTo(0, 360); g.fill();
    // Stilisierte Personen-Silhouette
    g.fillStyle = '#2c2520';
    g.beginPath(); g.arc(240, 145, 36, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(175, 360); g.quadraticCurveTo(185, 200, 240, 195); g.quadraticCurveTo(295, 200, 305, 360); g.fill();
    return o;
  }
  const demoImg = makeDemoImg();

  function drawPhoto(c, s, clipFn, box, imgOverride) {
    c.save();
    clipFn();
    const [x, y, w, h] = box;
    const im = imgOverride !== undefined ? imgOverride : state.img;
    if (im) {
      const z = imgOverride ? 1 : +$('zoom').value;
      const base = Math.max(w / im.width, h / im.height) * z;
      const dw = im.width * base, dh = im.height * base;
      const px = imgOverride ? 0 : +$('panx').value, py = imgOverride ? 0 : +$('pany').value;
      const dx = x + (w - dw) / 2 + px * (dw - w) / 2;
      const dy = y + (h - dh) / 2 + py * (dh - h) / 2;
      c.drawImage(im, dx, dy, dw, dh);
    } else {
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#8a8f98'); g.addColorStop(1, '#4b4f57');
      c.fillStyle = g; c.fillRect(x - 5, y - 5, w + 10, h + 10);
      c.fillStyle = '#fff9'; c.textAlign = 'center'; c.font = `64px ${BODY_FONT}`;
      c.fillText('Dein Bild', x + w / 2, y + h / 2);
    }
    c.restore();
  }

  // Bildflaeche = Rechteck abzueglich allem, was jenseits der Rissgrafik liegt
  function rectBelowTear(l, r) {
    if (l._clip) return l._clip;
    const [rx, ry, rw, rh] = r, solid = l.shapes.find(s => s.kind === 'solid');
    const p = new Path2D();
    if (!solid) { p.rect(rx, ry, rw, rh); return (l._clip = p); }
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const oc = o.getContext('2d', { willReadFrequently: true });
    oc.fill(new Path2D(solid.d));
    const data = oc.getImageData(0, 0, W, H).data, step = 4;
    if (l.id.includes('unten')) {
      const pts = [];
      for (let x = Math.floor(rx); x <= rx + rw; x += step) {
        let y = H - 1;
        for (; y >= 0; y--) if (data[(y * W + Math.min(x, W - 1)) * 4 + 3] > 8) break;
        pts.push([x, y >= 0 ? Math.min(y, ry + rh) : (pts.length ? pts[pts.length - 1][1] : ry + rh)]);
      }
      if (pts.length && pts[pts.length - 1][0] < rx + rw) pts.push([rx + rw, pts[pts.length - 1][1]]);
      p.moveTo(rx, ry); p.lineTo(rx + rw, ry);
      for (let i = pts.length - 1; i >= 0; i--) p.lineTo(pts[i][0], pts[i][1]);
      p.closePath();
    } else {
      const pts = [];
      for (let y = Math.floor(ry); y <= ry + rh; y += step) {
        let x = W - 1;
        for (; x >= 0; x--) if (data[(Math.min(y, H - 1) * W + x) * 4 + 3] > 8) break;
        pts.push([x >= 0 ? Math.min(x, rx + rw) : (pts.length ? pts[pts.length - 1][0] : rx + rw), y]);
      }
      if (pts.length && pts[pts.length - 1][1] < ry + rh) pts.push([pts[pts.length - 1][0], ry + rh]);
      p.moveTo(rx, ry);
      for (const pt of pts) p.lineTo(pt[0], pt[1]);
      p.lineTo(rx, ry + rh);
      p.closePath();
    }
    return (l._clip = p);
  }

  function draw(c, l, color, name, quote, imgOverride) {
    c.clearRect(0, 0, W, H);
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (const s of l.shapes) {
      if (s.kind !== 'pic') continue;
      if (s.circle) {
        const [cx, cy, d] = s.circle;
        drawPhoto(c, s, () => { c.beginPath(); c.arc(cx + d / 2, cy + d / 2, d / 2, 0, Math.PI * 2); c.clip(); }, [cx, cy, d, d], imgOverride);
      } else if (s.d) {
        drawPhoto(c, s, () => c.clip(new Path2D(s.d)), s.box, imgOverride);
      } else {
        drawPhoto(c, s, () => c.clip(rectBelowTear(l, s.rect)), s.rect, imgOverride);
      }
    }
    // Rissgrafik liegt immer ueber dem Bild und maskiert es
    for (const s of l.shapes) {
      if (s.kind === 'solid') { c.fillStyle = '#fff'; c.fill(new Path2D(s.d)); }
      else if (s.kind === 'tex' && paper.complete && paper.naturalWidth) {
        c.save(); c.globalAlpha = .57; c.clip(new Path2D(s.d));
        c.fillStyle = c.createPattern(paper, 'repeat'); c.fillRect(0, 0, W, H); c.restore();
      }
    }
    drawText(c, l, name, quote);
  }

  function render() {
    draw(ctx, state.layout, state.color, $('name').value || ' ', $('quote').value || ' ');
  }

  // UI: Gliederung in Rissgrafik und Kreisform
  function thumbs() {
    const box = $('layouts'); box.innerHTML = '';
    const groups = [
      { title: 'Rissgrafik', items: LAYOUTS.filter(l => l.variant === 1) },
      { title: 'Kreisform', items: LAYOUTS.filter(l => l.variant === 2) }
    ];
    groups.forEach(gr => {
      const wrap = document.createElement('div');
      const h = document.createElement('h3'); h.className = 'group-title'; h.textContent = gr.title;
      const grid = document.createElement('div'); grid.className = 'layout-grid';
      gr.items.forEach(l => {
        const b = document.createElement('button'); b.type = 'button';
        const t = document.createElement('canvas'); t.width = 480; t.height = 270;
        b.append(t, l.label);
        b.onclick = () => { state.layout = l; render(); mark(); };
        b._l = l; b._c = t; grid.append(b);
      });
      wrap.append(h, grid); box.append(wrap);
    });
    mark(); paintThumbs();
  }
  function paintThumbs() {
    for (const b of $('layouts').querySelectorAll('button')) {
      const c = b._c.getContext('2d'); c.save(); c.scale(480 / W, 270 / H);
      draw(c, b._l, state.color, 'Max Mustermann', '"Jesus sagt, ich bin das Licht des Lebens..."\nJoh. 8,15', state.img || demoImg);
      c.restore();
    }
  }
  function mark() { for (const b of $('layouts').querySelectorAll('button')) b.classList.toggle('on', b._l === state.layout); }

  PALETTE.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button';
    b.style.background = p.c; b.title = p.name; b.setAttribute('aria-label', p.name);
    b.onclick = () => { state.color = p.c; for (const x of $('colors').children) x.classList.remove('on'); b.classList.add('on'); render(); paintThumbs(); };
    if (!i) b.classList.add('on');
    $('colors').append(b);
  });

  $('photo').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { state.img = await createImageBitmap(f, { imageOrientation: 'from-image' }); }
    catch { state.img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); }); }
    $('zoom').value = 1; $('panx').value = 0; $('pany').value = 0;
    render(); paintThumbs();
  };
  ['name', 'quote', 'zoom', 'panx', 'pany'].forEach(id => $(id).addEventListener('input', render));

  const fileName = () => 'Konfi-' + ($('name').value.trim().replace(/[^\wäöüÄÖÜß-]+/g, '_') || 'Folie') + '.png';
  const toBlob = () => new Promise(r => cv.toBlob(r, 'image/png'));
  function save(blob) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName();
    document.body.append(a); a.click(); a.remove();
  }
  function ready() {
    if (state.img) return true;
    return confirm('Du hast noch kein Bild hochgeladen. Trotzdem exportieren?');
  }
  $('download').onclick = async () => { if (ready()) save(await toBlob()); };
  $('send').onclick = async () => {
    if (!ready()) return;
    const blob = await toBlob(), file = new File([blob], fileName(), { type: 'image/png' });
    const to = $('mail').value.trim();
    const subject = 'Konfi-Vorstellung: ' + $('name').value.trim();
    const text = 'Hallo,\n\nhier ist meine Vorstellungsfolie für die Konfi-Vorstellung.\n\n' + $('name').value.trim();
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: subject, text }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    save(blob);
    location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text + '\n\n(Bitte die gespeicherte Bilddatei "' + fileName() + '" an diese Mail anhängen.)');
    $('mailhint').textContent = 'Das Bild wurde gespeichert und dein Mailprogramm geöffnet – bitte die Datei „' + fileName() + '“ als Anhang hinzufügen.';
  };

  window.__konfi = { state, render, LAYOUTS, PALETTE };
  thumbs(); render();
  const refresh = () => { render(); paintThumbs(); };
  if (document.fonts) {
    Promise.all([document.fonts.load(`120px "Caveat Brush"`), document.fonts.load(`56px "Archivo Narrow"`)]).then(refresh).catch(() => {});
    document.fonts.ready.then(refresh);
  }
})();
