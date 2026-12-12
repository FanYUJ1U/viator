(() => {
  const numerals = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ'];
  const serial = (i) => String(i + 1).padStart(2, '0');
  const arrow = '<svg aria-hidden="true" viewBox="0 0 42 16"><path d="M1 8H40M32 1L40 8L32 15"/></svg>';
  const pivot =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 11c0-3 4-5 9-5s9 2 9 6-4 6-9 6H4m4-4-4 4 4 4M12 2v19" /></svg>';
  const star =
    '<svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z"/><path stroke="currentColor" d="M6 6L18 18M6 18L18 6"/></svg>';
  const labels = { wing: [30, 43, 77, 29], arch: [25, 31, 52, 78], hand: [75, 15, 25, 73] };
  const faceName = ['翻看设计笔记', '返回作品正面'];
  const esc = (str) =>
    String(str || '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );

  // Plate registration marks, dimension rulers and construction guides.
  const rulers = Array.from(
    { length: 81 },
    (_, i) =>
      'M' +
      (72 + 8 * i) +
      ' 597v' +
      (i % 10 ? (i % 2 ? 4 : 7) : 15) +
      'M40 ' +
      (578 - 7 * i) +
      'h' +
      (i % 10 ? (i % 2 ? 4 : 7) : 13),
  ).join('');
  const fan = Array.from(
    { length: 42 },
    (_, i) => '<path transform="rotate(' + (i * 2 + 188) + ' 320 320)" d="M320 46V' + (i % 5 ? 35 : 13) + '"/>',
  ).join('');
  const chart = `<svg class="gl-chart" viewBox="0 0 640 640" fill="none" stroke="currentColor" aria-hidden="true">
    <defs>
      <filter id="gl-blueprint" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 .07  0 0 0 0 .235  0 0 0 0 .755  -1.03 0 0 1.02 0"/>
      </filter>
    </defs>
    <g stroke-width=".8">
      <g stroke-opacity=".44">
        <path d="M-190 320H680M320 -35V670 M40 12V627M15 597H712"/>
        <path d="${rulers}"/>
        <path d="M-126 529L624 -8M-157 473L642 109M-115 534L708 101M-106 565L559 83" opacity=".48"/>
        <path d="M40 44H585V597 M77 12V652 M-59 166H645 M-52 468H632 M489 4V652" stroke-dasharray="3 6"/>
        <circle cx="320" cy="320" r="275"/><circle cx="320" cy="320" r="316" stroke-dasharray="1.3 6"/>
        <path d="M22 317A299 299 0 0 1 488 75 M95 539L549 95 M112 138L559 583"/>
        <g transform="rotate(-24 320 320)"><ellipse cx="320" cy="320" rx="359" ry="141"/>
        <path d="M-35 319A355 128 0 0 0 675 320"/></g>
        <g transform="translate(585 468)">
          <circle cy="-126" r="42"/><circle cy="-42" r="42"/><circle cy="42" r="42"/>
          <path d="M-59 -84H52M-59 0H52 M-59 84H52"/>
        </g>
      </g>
      <g opacity=".79">${fan}</g>
      <path d="M-100 320H81M555 320H676l-10 -5M676 320l-10 5M320 -24V62M320 576V655l-6 -15M320 655l6 -15 M27 166H54M27 468H54M320 606v-21M585 588v18" stroke-width="1.35"/>
      <path d="M40 124H98M40 128H72M122 51H180M125 55H161 M541 563H576M548 568H581"/>
      <g fill="currentColor" stroke="none"><circle cx="40" cy="166" r="2.8"/><circle cx="40" cy="468" r="2.8"/><circle cx="585" cy="320" r="3.5"/><circle cx="585" cy="552" r="4.5"/><circle cx="320" cy="597" r="2"/><circle cx="125" cy="51" r="2.4"/></g>
    </g>
    <g stroke="none" fill="currentColor" font-size="17" font-style="italic">
      <text x="14" y="161">Y₁</text><text x="14" y="464">Y₂</text>
      <text x="632" y="311">x</text><text x="329" y="630">y</text>
      <text x="145" y="45">α</text><text x="599" y="574">β</text>
      <text x="330" y="36" font-size="14">0°</text>
    </g></svg>`;
  let dispose;
  window.renderGallery = (container, index = 0) => {
    dispose?.();
    const { works } = window.archive;
    if (!works.length) {
      container.textContent = '暂无作品';
      return;
    }
    index = Math.min(works.length - 1, Math.max(0, Number(index) | 0));
    const item = works[index];
    const coords = labels[item.image] || labels.wing;
    const pieceSrc = (entry) => esc(window.plateURL(entry.image));
    const src = pieceSrc(item);
    const stamps = works
      .map(
        (w, i) =>
          `<button type="button" class="gl-stamp" data-plate="${i}" aria-label="第 ${i + 1} 幅，${esc(w.title)}" title="${esc(w.title)}" ${i === index ? 'aria-current="true"' : ''}>
        <img src="${pieceSrc(w)}" class="etch" alt="" draggable="false"><span>${serial(i)}</span></button>`,
      )
      .join('');
    const crop = (
      i,
      side,
    ) => `<span class="gl-window gl-${side}" style="--slice-x:${coords[i * 2]}%;--slice-y:${coords[i * 2 + 1]}%">
      <img alt="" src="${src}" draggable="false" class="etch"></span>`;
    container.innerHTML = `<div class="gl-root" role="region" aria-label="作品图录">
      <div class="gl-layout">
        <div class="gl-figure">
          <span class="gl-watermark" aria-hidden="true">${numerals[index] || serial(index)}</span>
          ${chart}
          <button type="button" class="gl-piece" aria-label="${esc(item.title)}，翻看设计笔记" aria-pressed="false">
            <span class="gl-rotor">
              <span class="gl-sheet gl-front">
                <img class="gl-echo" src="${src}" alt="" draggable="false">
                <img class="gl-echo gl-echo-2" src="${src}" alt="" draggable="false">
                <img class="gl-source etch" src="${src}" alt="${esc(item.alt)}" draggable="false">
              </span>
              <span class="gl-sheet gl-back" aria-hidden="true">
                <img class="gl-ink" src="${src}" alt="" draggable="false">
                <img class="gl-slice etch" src="${src}" alt="" draggable="false">
                ${crop(0, 'one')}${crop(1, 'two')}
                <svg class="gl-guides" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".15">
                  <path d="M${coords[0] - 12} 0V100 M0 ${coords[1] + 12}H100 M${coords[2] + 10} 0V100 M0 ${coords[3] - 10}H100"/>
                  <circle cx="50" cy="50" r="39.8"/><circle cx="50" cy="50" r="34" stroke-dasharray=".45 .5"/>
                  <path d="M16 16L84 84M70 10L17 76"/>
                </svg>
              </span>
            </span>
          </button>
          <span class="gl-coordinate" aria-hidden="true">A<sub>${index + 1}</sub></span>
        </div>
        <div class="gl-leaf">
          <div class="gl-meta"><span>FIG. ${serial(index)}</span><i></i>${star}<time>${esc(item.date)}</time></div>
          <h1 class="gl-title">${esc(item.title)}</h1>
          <p class="gl-name" lang="en">${esc(item.en)}</p>
          <div class="gl-copy" aria-live="polite">
            <p>${esc(item.description)}</p>
            <p aria-hidden="true">${esc(item.note)}</p>
          </div>
          <button type="button" class="gl-flip" aria-pressed="false">${pivot}<span>${faceName[0]}</span></button>
          <div class="gl-selector" role="group" aria-label="选择作品" ${works.length === 1 ? 'hidden' : ''}>
            <button type="button" class="gl-step gl-prev" aria-label="上一幅" title="上一幅 (←)">${arrow}</button>
            <div class="gl-strip">${stamps}</div>
            <button type="button" class="gl-step gl-next" aria-label="下一幅" title="下一幅 (→)">${arrow}</button>
          </div>
        </div>
      </div>
    </div>`;
    const root = container.firstElementChild;
    const get = (s) => root.querySelector('.gl-' + s);
    const art = get('piece'),
      flip = get('flip');
    let reverse = false;
    const lens = get('one');
    const resetLens = () => {
      lens.style.setProperty('--slice-x', coords[0] + '%');
      lens.style.setProperty('--slice-y', coords[1] + '%');
      lens.classList.remove('gl-tracking');
    };
    // A registration window doubles as a loupe after the plate turns.
    art.onpointermove = (e) => {
      if (!reverse || e.pointerType !== 'mouse') return;
      const bounds = art.getBoundingClientRect();
      const pos = (v) => Math.min(87, Math.max(13, v * 100));
      const x = pos((e.clientX - bounds.left) / bounds.width);
      const y = pos((e.clientY - bounds.top) / bounds.height);
      lens.classList.add('gl-tracking');
      lens.style.setProperty('--slice-x', x + '%');
      lens.style.setProperty('--slice-y', y + '%');
      lens.dataset.pos = 'X ' + Math.round(x) + '  Y ' + Math.round(y);
    };
    art.onpointerleave = resetLens;
    function showNote() {
      reverse = !reverse;
      resetLens();
      root.classList.toggle('gl-reverse', reverse);
      flip.lastElementChild.textContent = faceName[+reverse];
      art.setAttribute('aria-label', item.title + '，' + faceName[+reverse]);
      for (const b of [art, flip]) b.setAttribute('aria-pressed', String(reverse));
      [...get('copy').children].forEach((p, i) => p.setAttribute('aria-hidden', String(i !== Number(reverse))));
    }
    function select(i) {
      const next = (i + works.length) % works.length;
      if (next !== index) window.go('works/' + (next + 1));
      else if (reverse) showNote();
    }
    flip.onclick = showNote;
    [...get('strip').children].forEach((b, i) => (b.onclick = () => select(i)));
    get('prev').onclick = () => select(index - 1);
    get('next').onclick = () => select(index + 1);
    const active = get('strip').children[index];
    const strip = get('strip');
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
    let touch,
      swiped = false;
    art.addEventListener('pointerdown', (e) => {
      swiped = false;
      touch = [e.clientX, e.clientY];
      art.setPointerCapture(e.pointerId);
    });
    art.onpointercancel = () => {
      touch = null;
    };
    art.onpointerup = (e) => {
      if (!touch) return;
      const x = e.clientX - touch[0],
        y = e.clientY - touch[1];
      touch = null;
      if (Math.abs(x) > 32 && Math.abs(x) > Math.abs(y) * 1.3) {
        swiped = true;
        select(x < 0 ? index + 1 : index - 1);
      }
    };
    art.onclick = (e) => {
      if (!swiped || e.detail === 0) showNote();
      swiped = false;
    };
    const onKey = (e) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
        e.target.isContentEditable
      )
        return;
      if (!root.isConnected) {
        dispose?.();
        return;
      }
      if (
        !root.getClientRects().length ||
        root.closest('[inert],[aria-hidden="true"]') ||
        document.querySelector('dialog[open]')
      )
        return;
      if (/^(ArrowRight|ArrowLeft)$/.test(e.key)) {
        e.preventDefault();
        select(index + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    document.addEventListener('keydown', onKey);
    dispose = () => document.removeEventListener('keydown', onKey);
  };
})();
