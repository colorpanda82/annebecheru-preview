/* annebecheru.com. No library. Every part checks that what it needs is on the page. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');

  /* header: menus open on hover or keyboard and stay open while the pointer travels to them */
  const top = $('.top');
  if (top) {
    const stuck = () => top.classList.toggle('stuck', scrollY > 8);
    addEventListener('scroll', stuck, { passive: true }); stuck();
    let t;
    const items = $$('.nav .has');
    const show = (el) => { clearTimeout(t); items.forEach((x) => x.classList.toggle('open', x === el)); };
    const hide = (ms) => { clearTimeout(t); t = setTimeout(() => show(null), ms); };
    items.forEach((el) => {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); const open = items.some((x) => x.classList.contains('open')); t = setTimeout(() => show(el), open ? 140 : 60); });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(320); });
      el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) show(el); });
      el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) hide(0); });
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { show(null); menu(false, root.classList.contains('mm')); } });
    const burger = $('.burger'), sheet = $('.sheet');
    const menu = (on, back) => { root.classList.toggle('mm', on); burger.setAttribute('aria-expanded', on); $$('main,.jour,.foot').forEach((e) => { e.inert = on; }); if (back) burger.focus(); };
    burger.addEventListener('click', () => menu(!root.classList.contains('mm')));
    sheet.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
    matchMedia('(min-width:761px)').addEventListener('change', () => menu(false));
  }

  /* "Book a session" opens her Google calendar in a window on this page. Google's page is loaded only then */
  let book;
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-book]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    if (!book) {
      book = document.createElement('dialog'); book.className = 'book'; book.setAttribute('aria-labelledby', 'book-h');
      book.innerHTML = `<div class="bh"><h2 id="book-h">Book a session</h2><a href="${a.href}" target="_blank" rel="noopener">Open in a new tab</a><button type="button" aria-label="Close"><i></i></button></div><div class="bf"><p>Loading the calendar…</p><iframe title="Anne Becheru’s booking calendar" src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ1VLeUEhtHFhieWp6aMgPgu-qBgx2DVW9RlL-Q2U8p2nHFfeXA9F0Iv9P4AMZ_GExYLLm_CuFF5?gv=true"></iframe></div>`;
      document.body.append(book);
      $('iframe', book).addEventListener('load', () => { $('.bf p', book).hidden = true; });
      book.addEventListener('click', (ev) => { if (ev.target === book || ev.target.closest('button')) book.close(); });
      book.addEventListener('close', () => root.classList.remove('booking'));
    }
    root.style.setProperty('--sw', `${innerWidth - root.clientWidth}px`); root.classList.add('booking'); book.showModal();
  });

  /* A link to another website opens in a new tab; a link within this site opens in the same one (Cristian, 31 Dec 2026). The menus, the logo
     and the footer always stay in the same tab (SAME), and the booking link opens its window. rel="external" marks another site on the same
     address, as in the GitHub previews, where all three sites share one. */
  const SAME = '.top, .sheet, .foot, [data-book], .book';
  const note = document.createElement('span');
  note.id = 'new-tab-note'; note.hidden = true; note.textContent = 'Opens in a new tab'; document.body.append(note);
  const away = (box) => $$('a[href]', box).forEach((l) => {
    if (!l.target) {
      if (l.closest(SAME) || l.hasAttribute('download') || !/^https?:$/.test(l.protocol)) return;
      if (l.origin === location.origin && !l.relList.contains('external')) return;
      l.target = '_blank'; l.relList.add('noopener');
    }
    if (l.target === '_blank' && !/new tab/i.test(l.textContent)) l.setAttribute('aria-describedby', `${l.getAttribute('aria-describedby') || ''} new-tab-note`.trim());
  });
  away(document);
  new MutationObserver((c) => c.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) away(n); }))).observe(document.body, { childList: true });  // the cookie box comes later

  /* the ink in a button starts where the pointer touches it */
  document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('.btn'); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`); b.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`); }, { passive: true });

  /* section headlines below the first screen rise once */
  $$('main>section .h2').forEach((h) => { if (h.getBoundingClientRect().top > innerHeight) h.classList.add('rise', 'rs'); });

  /* her name at the very end of the page can never rise far above the lower edge, so it has its own line to cross */
  $$('.foot .nm').forEach((n) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { n.classList.add('in'); o.disconnect(); } }, { threshold: .15 }).observe(n));

  /* things that arrive once, when they come into view */
  const come = (el) => el.classList.add(el.matches('.pen,.hand') ? 'drawn' : 'in');
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { come(e.target); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.anim,.rs,.rv,.ch,.pen,.hand').forEach((el) => { if (el.closest('.hero,.phead,.cover') && el.matches('.pen,.hand')) setTimeout(come, 700, el); else seen.observe(el); });
  /* the ring around "back to top" fills as the page is read, in whole steps, so it is redrawn a hundred times at most */
  const tt = $('.totop');
  if (tt && !still.matches) {
    let was = -1;
    const ring = () => { const k = Math.round(scrollY / Math.max(1, root.scrollHeight - innerHeight) * 100); if (k !== was) { was = k; tt.style.setProperty('--sp', `${k}%`); } };
    addEventListener('scroll', ring, { passive: true }); ring();
  }

  /* a mouse wheel moves the page in jumps; this eases them. A trackpad, a phone, the keyboard and find-in-page keep the browser's own
     scrolling: the listener that may hold a wheel event back is only added once a mouse with notches has been seen */
  if (!still.matches && matchMedia('(pointer:fine)').matches) {
    const notch = (e) => !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.deltaX && (e.deltaMode === 1 || (e.wheelDeltaY && Math.abs(e.wheelDeltaY) % 120 === 0 && e.wheelDeltaY !== -3 * e.deltaY));
    const own = (el) => { for (let x = el; x && x !== document.body && x !== root; x = x.parentElement) if (x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return true; return false; };
    let to = 0, at = 0, raf = 0, last = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const step = (now) => {
      const d = Math.min(.05, (now - last) / 1000); last = now;
      if (Math.abs(scrollY - at) > 2) { raf = 0; return; }              /* something else moved the page: let it */
      at += (to - at) * (1 - Math.exp(-d * 11)); if (Math.abs(to - at) < .5) at = to;
      scrollTo({ top: at, behavior: 'instant' }); raf = at === to ? 0 : requestAnimationFrame(step);
    };
    const ease = (e) => {
      if (e.defaultPrevented) return;
      if (!notch(e)) { stop(); if (!e.ctrlKey && !e.deltaX) { removeEventListener('wheel', ease); addEventListener('wheel', look, { passive: true }); } return; }
      if (root.classList.contains('mm') || own(e.target)) return;
      e.preventDefault();
      if (!raf) { to = at = scrollY; last = performance.now(); raf = requestAnimationFrame(step); }
      to = Math.max(0, Math.min(root.scrollHeight - innerHeight, to + (e.deltaMode === 1 ? e.deltaY * 34 : Math.sign(e.deltaY) * Math.max(100, Math.abs(e.deltaY)))));
    };
    const look = (e) => { if (notch(e)) { removeEventListener('wheel', look); addEventListener('wheel', ease, { passive: false }); } };
    addEventListener('wheel', look, { passive: true });
    ['keydown', 'pointerdown'].forEach((k) => addEventListener(k, stop, { passive: true }));
  }

  /* on paper everything has arrived and every answer is open */
  addEventListener('beforeprint', () => { $$('.anim,.rs,.rv,.ch,.pen,.hand').forEach(come); $$('.vision .st span').forEach((w) => w.classList.add('lit')); $$('main details:not([open])').forEach((d) => { d.open = true; d.dataset.printed = ''; }); });
  addEventListener('afterprint', () => $$('details[data-printed]').forEach((d) => { d.open = false; delete d.dataset.printed; }));

  /* the vision sentence lights up word by word as it is read */
  const st = $('.vision .st');
  if (st && !still.matches) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
    const ws = $$('span', st);
    const lit = () => { const b = st.getBoundingClientRect(), p = (innerHeight * .86 - b.top) / (b.height + innerHeight * .28); ws.forEach((w, i) => { if (i / ws.length < p) w.classList.add('lit'); }); };
    addEventListener('scroll', lit, { passive: true }); addEventListener('resize', lit); lit();
  }

  /* sections beside the text: mark the one being read */
  const side = $$('.siderail a');
  if (side.length) {
    const at = side.map((a) => document.getElementById(a.hash.slice(1)));
    let was = -1;
    const mark = () => { let k = -1; at.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .36) k = i; }); if (k !== was) { side.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); was = k; } };
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  /* wordy tables become one card per row on phones: the first cell is the title, the column name stands beside each value */
  $$('.chap table').forEach((t) => {
    const hs = $$('thead tr>*', t).map((h) => h.textContent.trim()), n = hs.length, long = Math.max(0, ...$$('tbody td:not(:first-child)', t).map((d) => d.textContent.length));
    if (!((n > 3 && long > 24) || (n === 3 && long > 70))) return;
    t.classList.add('stk'); $$('tbody tr', t).forEach((r) => [...r.children].forEach((d, i) => { if (i && hs[i]) d.dataset.l = hs[i]; }));
  });

  /* a table or chart that scrolls sideways can be reached and moved with the keyboard */
  const reach = () => $$('.tbl,.vsc').forEach((e) => { const s = e.scrollWidth > e.clientWidth + 2; if (s) { e.tabIndex = 0; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Scrolls sideways'); } else { e.removeAttribute('tabindex'); e.removeAttribute('role'); e.removeAttribute('aria-label'); } });
  reach(); addEventListener('load', reach); addEventListener('resize', reach);

  /* receipts */
  $$('.rwrap').forEach((w) => {
    const bs = $$('.rsel button', w), rs = $$('.receipt', w);
    bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); rs.forEach((r, j) => { r.classList.toggle('flip', i === j && r.hidden); r.hidden = i !== j; }); }));
  });

  /* covers and photo cards lean a little towards the pointer, like something held in the hand */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !still.matches) $$('.ecard .pl,.tile .pl').forEach((el) => {
    const c = el.closest('a') || el;
    c.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; el.style.transform = `perspective(1000px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`; el.style.transition = 'transform .15s'; }, { passive: true });
    c.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; });
  });

  /* the cover that was pressed is the one that travels to the next page */
  addEventListener('click', (e) => { const p = e.target.closest?.('a[href^="/annebecheru-preview/writing/"]')?.querySelector('.plate'); if (!p) return; document.querySelectorAll('.plate').forEach((x) => { x.style.viewTransitionName = x === p ? 'cover' : 'none'; }); });

  /* what is missing in a form is said under the field, in our words, and the first one gets the cursor */
  const right = window.askRight = (f) => {
    const bad = [...f.elements].filter((e) => {
      if (!e.willValidate) return false;
      const no = !e.checkValidity(), host = e.closest('label') || e, id = `${e.id}-m`;
      let m = document.getElementById(id);
      if (!no) { m?.remove(); e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); return false; }
      if (!m) { m = document.createElement('span'); m.id = id; m.className = 'miss'; (host === e ? e.parentElement.matches('.ijr') ? e.parentElement : e : e).after(m); }
      m.textContent = e.validity.typeMismatch ? 'Check this email address.' : e.dataset.m || 'Enter your email address.';
      e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', id);
      if (!e._w) { e._w = true; e.addEventListener('input', () => { if (e.getAttribute('aria-invalid') && e.checkValidity()) right.clear(e, id); }); }
      return true;
    });
    bad[0]?.focus();
    return !bad.length;
  };
  right.clear = (e, id) => { document.getElementById(id)?.remove(); e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); };

  /* asking for a class: the same short form at the foot of every AI classes page */
  const ask = $('#ask');
  if (ask) {
    const msg = $('.dlmsg', ask), btn = $('button', ask), label = btn.textContent;
    ask.addEventListener('submit', async (e) => {
      e.preventDefault(); if (btn.disabled || !right(ask)) return;
      btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = ''; msg.classList.remove('ok');
      try {
        const r = await fetch(ask.getAttribute('action'), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(ask)).toString() });
        if (!r.ok) throw new Error(r.status);
        ask.reset(); msg.textContent = 'Thank you. We will write to you about your class.'; msg.classList.add('ok'); if (window.gtag) window.gtag('event', 'ai_classes_request');
      } catch { msg.textContent = 'The form did not go through. Try again, or write to anne@brave-new.com.'; }
      btn.disabled = false; btn.textContent = label;
    });
  }

  /* sign-up forms. Turnstile (Asana 1221666245213018): brave-new.com's journal-subscribe refuses a sign-up without a
     token. The button is always in sight. The check runs by itself and only shows when Cloudflare needs the reader to
     do something (appearance interaction-only); a press before the token is there waits for it, 12 s at most. If the
     check cannot load, the form is sent anyway so the reader still gets the server's message. It loads when a form
     comes near, not with the page. */
  const forms = $$('form.js-sub');
  let gone = false;                       /* the check could not load */
  const reset = (f) => { if (window.turnstile && f._ts != null) window.turnstile.reset(f._ts); };
  const token = async (f) => {
    for (let i = 0; i < 80 && !gone; i++) { const v = $('[name="cf-turnstile-response"]', f)?.value; if (v) return v; await new Promise((r) => setTimeout(r, 150)); }
  };
  window.tsInit = () => forms.forEach((f) => {
    const b = $('.cf-turnstile', f); if (!b) return;
    f._ts = window.turnstile.render(b, { sitekey: b.dataset.sitekey, theme: root.dataset.theme || 'auto', appearance: 'interaction-only', 'expired-callback': () => reset(f) });
  });
  if (forms.length) {
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return; near.disconnect();
      const s = document.createElement('script'); s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=tsInit'; s.onerror = () => { gone = true; }; document.head.append(s);
      setTimeout(() => { if (!window.turnstile) gone = true; }, 8000);
    }, { rootMargin: '900px' });
    forms.forEach((f) => near.observe(f));
  }
  forms.forEach((f) => {
    const msg = $('.sub-msg', f), btn = $('button[type=submit]', f), label = btn.textContent;
    f.noValidate = true;
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault(); if (!right(f)) return;
      const co = f.elements.company, jr = f.elements.journal;   /* the portfolio form asks about the Journal; the others are the Journal */
      const only = !!jr && !jr.checked;
      btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = ''; msg.classList.remove('ok');
      const back = (m) => { msg.textContent = m; btn.disabled = false; btn.textContent = label; };
      try {
        const tok = await token(f);
        const r = await fetch(f.getAttribute('action'), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: f.elements.email.value.trim(), source: f.dataset.source, company: co ? co.value.trim() : '', ...(jr && { journal: jr.checked }), 'cf-turnstile-response': tok }) });
        const d = await r.json().catch(() => ({ ok: false }));
        if (r.ok && d.ok) { f.reset(); msg.textContent = only ? 'Thank you. We will send the portfolio to your address.' : 'Check your inbox and click the link to confirm.'; msg.classList.add('ok'); btn.textContent = 'Sent'; f.dispatchEvent(new Event('sent')); }
        else { back(d.message || 'Something went wrong. Try again shortly.'); reset(f); }
      } catch { back('Could not reach the mailing list. Try again shortly.'); }
    });
  });
})();
