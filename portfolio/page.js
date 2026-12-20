import { getSite } from '../lib/site.js';
(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const SOURCE = location.origin;
  const startHash = decodeURIComponent(location.hash.slice(1));
  history.scrollRestoration = 'manual';
  const { settings, projects } = await getSite();
  const work = projects.filter(p=>p.visible!==false);
  $$('[data-mail]').forEach(a=>{a.href=settings.linkedin||'https://www.linkedin.com/in/virajdeshmukh1/';a.target='_blank';a.rel='noopener';});
  if (!work.length) { $('#rows').textContent='Projects are available at github.com/deshmukh-viraj'; return; }
  const groups = [...new Set(work.map(p=>p.category))];
  const saved = { items:[{value:work.length,label:'Selected projects'},{value:groups.length,label:'Areas of work'},{value:work.filter(p=>p.category==='AI agents').length,label:'Agent projects'}] };
  const TOUR = work.slice(0,6).map(p=>p.id);
  const sections = groups.map((name,i)=>({id:'section-'+i,name,items:work.filter(p=>p.category===name).map(p=>({
    key:p.id,title:p.title,line:p.question||p.description,url:p.url,thumb:p.cover,via:p.tools,section:'section-'+i,
    view:p.url.startsWith('https://github.com/deshmukh-viraj/') ? {page:'/project.html?id='+encodeURIComponent(p.id)}:null
  }))}));
  const byKey = new Map(sections.flatMap(s=>s.items.map(i=>[i.key,i])));
  const src = t=>t;
  const wh = t=>[960,600];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (i, lazy = true) => `<img src="${src(i.thumb)}" width="${wh(i.thumb)[0]}" height="${wh(i.thumb)[1]}" alt="${esc(i.title)}" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
  const link = (i, inner) => `<a class="work" href="${esc(i.url)}" target="_blank" rel="noopener" data-id="${esc(i.key)}">${inner}</a>`;
  const film = Array.from(byKey.values()).filter(p=>p.thumb);
  $('#film').innerHTML = film.map(i => `<li>${link(i, img(i, false))}</li>`).join('');

  // start here rail
  $('#rail').insertAdjacentHTML('beforeend', TOUR.map(k => byKey.get(k)).filter(Boolean).map(i =>
    link(i, `<div class="pic">${img(i, false)}${i.view && i.view.video ? '<span class="play">Play</span>' : ''}</div><h3>${esc(i.title)}</h3>`)).join(''));

  // endless wall
  const stills = [...film,...film,...film];
  const narrow = matchMedia('(max-width: 760px)').matches;
  const nCols = narrow ? 2 : 4;
  const wall = $('#wall');
  const cols = Array.from({ length: nCols }, (_, c) => {
    const list = stills.filter((_, k) => k % nCols === c);
    const html = list.map(i => `<li>${link(i, img(i))}</li>`).join('');
    const col = document.createElement('div');
    col.className = 'col';
    col.innerHTML = `<ul>${html}${html.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ')}</ul>`;
    wall.appendChild(col);
    // height of one copy, worked out from the known picture shapes
    return { ul: col.firstChild, list, x: c * 130, speed: (c % 2 ? -1 : 1) * (22 + c * 5), h: 0 };
  });

  // index rows
  const rows = $('#rows');
  rows.innerHTML = sections.map(s => `
    <li class="row" data-section="${s.id}">
      <button type="button" aria-expanded="false" aria-controls="p-${s.id}"><strong>${esc(s.name)}</strong><span>${s.items.length}</span></button>
      <div class="panel" id="p-${s.id}" hidden></div>
    </li>`).join('');

  // arrow buttons, and a swipe that starts on the text still moves the pictures
  function sideways(panel) {
    const grid = $('.grid', panel), [prev, next] = $$('[data-slide]', panel);
    const ends = () => {
      prev.disabled = grid.scrollLeft < 8;
      next.disabled = grid.scrollLeft > grid.scrollWidth - grid.clientWidth - 8;
    };
    grid.addEventListener('scroll', ends, { passive: true });
    $$('[data-slide]', panel).forEach(b => b.addEventListener('click', () => {
      // step one picture at a time
      const items = $$('li', grid), edge = grid.getBoundingClientRect().left + parseFloat(getComputedStyle(grid).paddingLeft);
      const offs = items.map(li => li.getBoundingClientRect().left - edge);
      const by = +b.dataset.slide > 0 ? offs.find(o => o > 8) : [...offs].reverse().find(o => o < -8);
      if (by !== undefined) grid.scrollBy({ left: by, behavior: reduce ? 'auto' : 'smooth' });
    }));
    let from = null;
    panel.addEventListener('touchstart', e => {
      from = grid.contains(e.target) || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    panel.addEventListener('touchend', e => {
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
      from = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) (dx < 0 ? next : prev).click();
    }, { passive: true });
    // a mouse in a narrow window can drag the row too
    let down = null, dragged = false;
    grid.addEventListener('pointerdown', e => {
      dragged = false;
      if (e.pointerType === 'mouse' && e.button === 0 && grid.scrollWidth > grid.clientWidth) down = { x: e.clientX, left: grid.scrollLeft };
    });
    grid.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 6 && !dragged) { dragged = true; grid.style.scrollSnapType = 'none'; grid.setPointerCapture(e.pointerId); }
      if (dragged) grid.scrollLeft = down.left - dx;
    });
    const up = () => { down = null; grid.style.scrollSnapType = ''; };
    grid.addEventListener('pointerup', up);
    grid.addEventListener('pointercancel', up);
    grid.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    grid.addEventListener('dragstart', e => e.preventDefault());
  }

  const peek = $('.peek');
  let peekTimer;
  $$('.row', rows).forEach(row => {
    const s = sections.find(x => x.id === row.dataset.section);
    const btn = $('button', row), panel = $('.panel', row);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      const before = btn.getBoundingClientRect().top;
      // only one row open at a time
      if (open) $$('.row > button[aria-expanded="true"]', rows).forEach(other => {
        other.setAttribute('aria-expanded', 'false');
        $('.panel', other.parentElement).hidden = true;
      });
      btn.setAttribute('aria-expanded', open);
      panel.hidden = !open;
      peek.classList.remove('on');
      if (open && !panel.firstChild) {
        panel.innerHTML = (s.blurb ? `<p>${esc(s.blurb)}</p>` : '') + '<ul class="grid">' + s.items.map(i => `<li style="--r:${i.thumb ? (wh(i.thumb)[0] / wh(i.thumb)[1]).toFixed(3) : 1.6}">${link(i,
          (i.thumb ? img(i) : `<div class="textcard">${esc(i.title)}</div>`) +
          `<h3>${esc(i.title)}</h3>` + (/concept|unofficial/i.test(i.via || '') ? `<small>${esc(i.via)}</small>` : ''))}</li>`).join('') + '</ul>' +
          '<div class="slide-btns"><button type="button" data-slide="-1" disabled>Previous</button><button type="button" data-slide="1">Next</button></div>';
        sideways(panel);
      }
      measure();
      if (open) {
        // keep the tapped row where it was while the one above folds, then bring it up
        scrollBy(0, btn.getBoundingClientRect().top - before);
        scrollTo({ top: btn.getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    const thumbs = s.items.filter(i => i.thumb);
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !thumbs.length || btn.getAttribute('aria-expanded') === 'true') return;
      let k = 0;
      const show = () => { peek.src = src(thumbs[k++ % thumbs.length].thumb); };
      show();
      peek.classList.add('on');
      clearInterval(peekTimer);
      if (!reduce) peekTimer = setInterval(show, 700);
    });
    btn.addEventListener('pointerleave', () => { clearInterval(peekTimer); peek.classList.remove('on'); });
  });
  rows.addEventListener('pointermove', e => {
    peek.style.transform = `translate(${Math.min(e.clientX + 28, innerWidth - 264)}px, ${clamp(e.clientY - 130, 10, innerHeight - 310)}px)`;
  });

  /* ---- viewer ---- */
  const viewer = $('.viewer'), stage = $('.v-stage');
  let current = null;
  function show(item) {
    current = item;
    $('#v-title').textContent = item.title;
    $('#v-via').textContent = item.via || '';
    $('#v-line').textContent = item.line || '';
    $('#v-link').href = item.url;
    const v = item.view || {};
    const abs = u => new URL(u, SOURCE).href;
    stage.replaceChildren();
    let el;
    if (v.video) {
      el = document.createElement('video');
      Object.assign(el, { src: abs(v.video), controls: true, autoplay: true, playsInline: true, poster: item.thumb ? src(item.thumb) : '' });
    } else {
      el = document.createElement('iframe');
      el.title = item.title;
      el.src = v.ig ? `https://www.instagram.com/p/${v.ig}/embed/captioned/` : abs(v.page);
      if (v.ig) el.className = 'ig';
    }
    stage.appendChild(el);
    if (!viewer.open) viewer.showModal();
    history.replaceState(null, '', '#' + item.key);
    window.kwTrack?.('item', item.key);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-id]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const item = byKey.get(a.dataset.id);
    if (!item || !item.view) return;           // sites and code open in a new tab
    e.preventDefault();
    show(item);
  });
  $('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { stage.replaceChildren(); history.replaceState(null, '', location.pathname + location.search); });
  $$('[data-step]').forEach(b => b.addEventListener('click', () => {
    const list = sections.find(s => s.id === current.section).items.filter(i => i.view);
    show(list[(list.indexOf(current) + +b.dataset.step + list.length) % list.length]);
  }));

  /* ---- numbers from admin; empty ones stay hidden ---- */
  const nums = (saved.items || []).filter(n => n.value !== null && n.value !== '' && n.value !== undefined);
  if (nums.length) {
    const box = $('#numbers');
    box.classList.toggle('many', nums.length > 1);
    box.innerHTML = nums.map(n => {
      const v = Number(n.value).toLocaleString('en-IE');
      return `<div><strong data-sc-count="0 ${v}">${v}</strong><p>${esc((n.suffix ? n.suffix + ' ' : '') + n.label)}</p>${n.detail ? `<small>${esc(n.detail)}</small>` : ''}</div>`;
    }).join('');
  }

  /* ---- loop seam ---- */
  const seam = $('.seam');
  const copy = document.createElement('div');
  copy.innerHTML = $('.hero').innerHTML.replace(/ data-(mail|jump)(="")?/g, '');
  seam.appendChild(copy);

  /* ---- manifesto words ---- */
  const why = $('[data-words]');
  why.innerHTML = why.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const words = $$('span', why);
  const whyAct = $('[data-act="why"]');

  const punchAct = $('[data-act="punch"]');
  const punch = $$('.punch span');
  const punchStage = $('.punch');
  function fitPunch() {
    const wide = innerWidth * 0.9;
    const sizes = punch.map(el => {
      el.style.fontSize = '100px';
      el.style.transform = 'none';
      return 100 * wide / el.offsetWidth;
    });
    // shrink everything together if the stack is too tall for the screen
    const tall = sizes.reduce((sum, s) => sum + s * 0.94, 0);
    const k = Math.min(1, innerHeight * 0.76 / tall);
    punch.forEach((el, i) => el.style.fontSize = `${sizes[i] * k}px`);
  }

  const engine = ScrollCraft.mount(document.body);

  /* ---- infinite marquees ---- */
  const marquees = $$('[data-marquee]').map(el => ({ el, track: el.firstElementChild, v: -el.dataset.marquee, x: 0, w: 0, drag: false, held: false, base: Math.abs(el.dataset.marquee), dir: -Math.sign(el.dataset.marquee), pushed: 0 }));
  function buildMarquees() {
    marquees.forEach(m => {
      $$('.track', m.el).slice(1).forEach(n => n.remove());
      m.w = m.track.getBoundingClientRect().width;
      if (!m.w) return;
      for (let i = Math.ceil(innerWidth / m.w) + 1; i > 0; i--) {
        const c = m.track.cloneNode(true);
        c.removeAttribute('id');
        c.setAttribute('aria-hidden', 'true');
        $$('a', c).forEach(a => a.tabIndex = -1);
        m.el.appendChild(c);
      }
    });
  }

  /* ---- the work strip is yours to push: drag or swipe sets speed and direction ---- */
  (function () {
    const m = marquees.find(x => x.el.classList.contains('film'));
    const el = m.el;
    const limit = v => clamp(v, -600, 600);
    let down = false, startX = 0, startY = 0, lastX = 0, lastT = 0, speed = 0, dragged = false;
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      down = true; dragged = false; speed = 0;
      m.held = true;              // freeze under the finger so a click lands
      startX = lastX = e.clientX; startY = e.clientY; lastT = e.timeStamp;
    });
    el.addEventListener('pointermove', e => {
      if (!down) return;
      if (!m.drag) {
        const dx = Math.abs(e.clientX - startX);
        if (dx < 6 || dx < Math.abs(e.clientY - startY)) return;
        m.drag = dragged = true;
        el.setPointerCapture(e.pointerId);
        el.classList.add('dragging');
        lastX = e.clientX; lastT = e.timeStamp;
        return;
      }
      const step = e.clientX - lastX, secs = Math.max(e.timeStamp - lastT, 8) / 1000;
      m.x += step;
      speed = lerp(speed, step / secs, 0.4);
      lastX = e.clientX; lastT = e.timeStamp;
    });
    const end = e => {
      down = false;
      m.held = false;
      if (!m.drag) return;
      m.drag = false;
      el.classList.remove('dragging');
      // holding still before letting go parks it for a moment
      m.v = e.timeStamp - lastT > 120 ? 0 : limit(speed);
      m.dir = Math.sign(speed) || m.dir;
      m.pushed = performance.now();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    addEventListener('pointerup', () => { down = m.held = false; });   // released off the strip
    // a drag must not open the picture it started on
    el.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
    // sideways trackpad swipe does the same; up and down still scrolls the page
    el.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      m.x -= e.deltaX;
      m.v = limit(m.v - e.deltaX * 2.2);
      m.dir = Math.sign(m.v) || m.dir;
      m.pushed = performance.now();
    }, { passive: false });
  })();

  let maxY = 0, whyTop = 0, whyLen = 1, punchTop = 0, punchLen = 1, panTop = 0, panLen = 1, wallTop = 0;
  function measure() {
    engine.layout();
    maxY = document.documentElement.scrollHeight - innerHeight;
    whyTop = whyAct.getBoundingClientRect().top + scrollY;
    whyLen = whyAct.offsetHeight - innerHeight;
    punchTop = punchAct.getBoundingClientRect().top + scrollY;
    punchLen = punchAct.offsetHeight - innerHeight;
    panTop = $('#start').getBoundingClientRect().top + scrollY;
    panLen = $('#start').offsetHeight - innerHeight;
    wallTop = $('.wall').getBoundingClientRect().top + scrollY;
    cols.forEach(c => {
      const w = c.ul.getBoundingClientRect().width;
      c.h = c.list.reduce((sum, i) => sum + w * wh(i.thumb)[1] / wh(i.thumb)[0] + 12, 0);
    });
  }
  let pending;
  new ResizeObserver(() => { clearTimeout(pending); pending = setTimeout(measure, 80); }).observe($('main'));
  let resizeTimer;
  let builtW = innerWidth, builtH = innerHeight;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (innerWidth === builtW && Math.abs(innerHeight - builtH) < 160) return measure();
      builtW = innerWidth; builtH = innerHeight;
      buildMarquees(); fitPunch(); measure(); buildDust();
    }, 180);
  });

  $$('[data-jump]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    let y = id === 'top' ? 0 : document.getElementById(id).getBoundingClientRect().top + scrollY;
    if (id === 'index') y += innerHeight * 0.34;   // past the fade
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---- the name, made of dots ---- */
  const canvas = $('#dust');
  const ctx = canvas.getContext('2d');
  if (!ctx) document.body.classList.add('no-dust');
  let W = 0, H = 0, R = 1, dots = [];
  function buildDust() {
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = '700 100px Unbounded, sans-serif';
    const size = 100 * (W * 0.88) / o.measureText('VIRAAJ').width;
    o.font = `700 ${size}px Unbounded, sans-serif`;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';
    o.fillText('VIRAAJ', W / 2, H * 0.42);
    const data = o.getImageData(0, 0, W, H).data;
    const inside = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 140) inside.push([x, y]);

    const count = Math.min(W < 760 ? 4200 : 8500, inside.length);
    const stride = inside.length / count;
    R = Math.max(W, H) * 0.62;
    // same cloud every rebuild, so a resize or zoom never reshuffles it
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    dots = Array.from({ length: count }, (_, k) => {
      const [hx, hy] = inside[Math.floor(k * stride)];
      const a = rnd() * Math.PI * 2, u = rnd() * 2 - 1, r = R * (0.35 + rnd() * 0.65);
      const q = Math.sqrt(1 - u * u);
      const old = dots[k];
      return {
        hx: hx + rnd() * 1.6 - 0.8, hy: hy + rnd() * 1.6 - 0.8,
        sx: Math.cos(a) * q * r, sy: u * r * 0.7, sz: Math.sin(a) * q * r,
        x: old ? old.x : rnd() * W, y: old ? old.y : rnd() * H, vx: 0, vy: 0,
        s: rnd() < 0.03 ? 2.8 : 1.2 + rnd() * 0.8,
        k: 0.008 + rnd() * 0.016
      };
    });
  }

  const cursor = { x: -999, y: -999, vx: 0, vy: 0 };
  addEventListener('pointermove', e => {
    if (cursor.x > -999) { cursor.vx = clamp(e.clientX - cursor.x, -40, 40); cursor.vy = clamp(e.clientY - cursor.y, -40, 40); }
    cursor.x = e.clientX; cursor.y = e.clientY;
  }, { passive: true });
  const away = () => { cursor.x = cursor.y = -999; };
  document.documentElement.addEventListener('pointerleave', away);
  addEventListener('pointercancel', away);
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') away(); });

  // k = how many 60ths of a second have passed, so every screen moves at the same pace
  function drawDust(f, spin, t, k) {
    const damp = Math.pow(0.86, k);
    ctx.clearRect(0, 0, W, H);
    const form = f * f * (3 - 2 * f);
    const angle = t * 0.04 + spin;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const reach = W < 760 ? 70 : 130;
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = lerp(0.4, 0.95, form);
    for (const d of dots) {
      const rx = d.sx * cos - d.sz * sin, rz = d.sx * sin + d.sz * cos;
      const p = clamp((R * 2.2) / (R * 2.2 + rz), 0.7, 1.4);   // depth, scaled with the window
      const tx = lerp(W / 2 + rx * p, d.hx, form);
      const ty = lerp(H / 2 + d.sy * p, d.hy, form);
      if (reduce) { d.x = tx; d.y = ty; }
      else {
        d.vx += (tx - d.x) * d.k * k;
        d.vy += (ty - d.y) * d.k * k;
        const dx = d.x - cursor.x, dy = d.y - cursor.y, dist = Math.hypot(dx, dy);
        if (dist < reach && dist > 0.1) {
          const push = (1 - dist / reach) ** 2 * k;
          d.vx += (dx / dist) * push * 3.2 - (dy / dist) * push * 1.2 + cursor.vx * push * 0.08;
          d.vy += (dy / dist) * push * 3.2 + (dx / dist) * push * 1.2 + cursor.vy * push * 0.08;
        }
        d.vx *= damp; d.vy *= damp;
        d.x += d.vx * k; d.y += d.vy * k;
      }
      // capped in real screen pixels, so zooming in cannot blow the dots up
      const s = Math.min(d.s * lerp(p, 1, form), 6 / (devicePixelRatio || 1), 3);
      ctx.fillRect(d.x, d.y, s, s);
    }
    ctx.globalAlpha = 1;
  }

  /* ---- a firefly leads the way from the last picture down to the photo wall ---- */
  const flyCanvas = $('#fly');
  const flyCtx = flyCanvas.getContext('2d');
  const bug = { x: 0, y: 0, on: false, trail: [] };
  function drawFly(y, t) {
    if (!flyCtx || reduce) return;
    const vh = innerHeight, vw = innerWidth;
    const from = panTop + panLen - vh * 0.7, to = wallTop;
    const q = (y - from) / (to - from);
    const glow = clamp(q / 0.12) * clamp((1.3 - q) / 0.25);
    if (glow <= 0) {
      if (bug.on) { flyCtx.clearRect(0, 0, flyCanvas.width, flyCanvas.height); bug.on = false; bug.trail.length = 0; }
      return;
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (flyCanvas.width !== Math.round(vw * dpr) || flyCanvas.height !== Math.round(vh * dpr)) {
      flyCanvas.width = Math.round(vw * dpr); flyCanvas.height = Math.round(vh * dpr);
    }
    // stay in the dark gap between the last picture and the wall, weaving as it goes
    const gone = y - (panTop + panLen);
    const tx = vw * (0.5 + 0.34 * Math.sin(clamp(q) * Math.PI * 2.1 + 0.9)) + Math.sin(t * 2.3) * 16 + Math.sin(t * 5.1) * 5;
    const ty = clamp(vh * 0.88 - gone, vh * 0.28, vh * 0.86) + Math.cos(t * 1.9) * 12 + Math.sin(t * 4.3) * 4;
    if (!bug.on) { bug.x = tx; bug.y = ty; bug.on = true; }
    bug.x = lerp(bug.x, tx, 0.08);
    bug.y = lerp(bug.y, ty, 0.08);
    bug.trail.unshift([bug.x, bug.y]);
    if (bug.trail.length > 34) bug.trail.pop();

    flyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flyCtx.clearRect(0, 0, vw, vh);
    bug.trail.forEach(([x, yy], k) => {
      const f = 1 - k / bug.trail.length;
      flyCtx.fillStyle = `rgba(255,214,110,${0.4 * f * f * glow})`;
      flyCtx.beginPath(); flyCtx.arc(x, yy, 0.6 + 2 * f, 0, Math.PI * 2); flyCtx.fill();
    });
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.4);
    const halo = flyCtx.createRadialGradient(bug.x, bug.y, 0, bug.x, bug.y, 70 * pulse);
    halo.addColorStop(0, `rgba(255,226,138,${0.95 * glow * pulse})`);
    halo.addColorStop(0.25, `rgba(255,190,70,${0.42 * glow})`);
    halo.addColorStop(1, 'rgba(255,170,40,0)');
    flyCtx.fillStyle = halo;
    flyCtx.fillRect(bug.x - 72, bug.y - 72, 144, 144);
    flyCtx.fillStyle = `rgba(255,248,214,${glow})`;
    flyCtx.beginPath(); flyCtx.arc(bug.x, bug.y, 4.4, 0, Math.PI * 2); flyCtx.fill();
  }

  /* ---- one loop drives everything ---- */
  let last = performance.now(), lastY = scrollY, velocity = 0, spin = 0, spinNow = 0, time = 0;
  function visible(el) { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  const wallSection = $('.wall');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let y = scrollY;

    // the last screen is the first one again
    if (!reduce && !viewer.open && maxY > innerHeight && y >= maxY - 2) {
      scrollTo(0, y - maxY + 2);
      lastY -= maxY;
      y = scrollY;
    }

    const moved = y - lastY;
    lastY = y;
    velocity = lerp(velocity, Math.min(Math.abs(moved) / Math.max(dt, 0.001) / 1000, 6), 0.08);
    if (!reduce) { spin += moved * 0.0012; time += dt; }
    spinNow = lerp(spinNow, spin, 0.05);

    marquees.forEach(m => {
      if (!m.w) return;
      if (!reduce && !m.drag && !m.held) {
        // after a push, drift back to the normal pace within a few seconds
        if (now - m.pushed > 1200) m.v = lerp(m.v, m.base * m.dir, 1 - Math.exp(-dt * 1.4));
        m.x += m.v * (1 + Math.min(velocity, 1.5) * 0.9) * dt;
      }
      m.x = (m.x % m.w + m.w) % m.w;
      for (const t of m.el.children) t.style.transform = `translate3d(${m.x - m.w}px,0,0)`;
    });

    if (!reduce) {
      if (visible(wallSection)) cols.forEach(c => {
        if (!c.h) return;
        c.x = ((c.x + c.speed * (1 + Math.min(velocity, 1.5)) * dt) % c.h + c.h) % c.h;
        c.ul.style.transform = `translate3d(0,${-c.x}px,0)`;
      });
    }

    const lit = Math.round(clamp((y - whyTop) / whyLen * 1.18 + 0.04) * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < lit));

    // black dissolves to white once the screen is pinned, and back before it lets go,
    // so there is never a moving edge between the two
    const vh2 = innerHeight;
    const ease = t => t * t * (3 - 2 * t);
    const white = ease(clamp((y - punchTop) / (vh2 * 0.7))) * ease(clamp((punchTop + punchLen - y) / (vh2 * 0.8)));
    punchStage.style.backgroundColor = `rgba(255,255,255,${white.toFixed(3)})`;
    // each row lands as the white arrives
    const pp = clamp((y - punchTop - vh2 * 0.3) / (punchLen - vh2 * 1.1));
    punch.forEach((el, i) => {
      const q = reduce ? 1 : clamp((pp * 1.15 - i * 0.22) / 0.26);
      el.style.opacity = q;
      el.style.transform = `scale(${1 + (1 - q) ** 3 * 1.4})`;
    });

    drawFly(y, now / 1000);

    if (ctx && dots.length) {
      const vh = innerHeight;
      const f = Math.max(1 - clamp(y / (vh * 0.85)), clamp((y - (maxY - vh)) / vh));
      const k = dt * 60;
      drawDust(f, spinNow * (1 - f), time, k);
      cursor.vx *= Math.pow(0.85, k); cursor.vy *= Math.pow(0.85, k);
    }
  }

  document.fonts.load('700 100px Unbounded').catch(() => {}).then(() => {
    buildMarquees();
    fitPunch();
    measure();
    buildDust();
    requestAnimationFrame(frame);
    fromHash(startHash);
  });

  function fromHash(id) {
    if (!id) return;
    const item = byKey.get(id);
    const row = $(`.row[data-section="${CSS.escape(id)}"]`);
    // aim again once pictures and pinned sections have settled
    const place = el => [150, 600, 1200].forEach(ms => setTimeout(() => { measure(); scrollTo(0, el.getBoundingClientRect().top + scrollY - 80); }, ms));
    if (row) {
      const btn = $('button', row);
      if (btn.getAttribute('aria-expanded') !== 'true') btn.click();
      place(row);
    } else if (item && item.view) show(item);
    else if (['contact', 'start', 'index'].includes(id)) {
      const el = document.getElementById(id);
      setTimeout(() => { measure(); scrollTo(0, el.getBoundingClientRect().top + scrollY + (id === 'index' ? innerHeight * 0.34 : 0)); }, 150);
    }
  }
  addEventListener('hashchange', () => fromHash(decodeURIComponent(location.hash.slice(1))));
})();
