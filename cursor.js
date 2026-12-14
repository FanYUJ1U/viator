(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const el = document.createElement('div');
  el.id = 'quill';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<svg viewBox="0 0 32 32"><path class="q-star" d="M16 0Q17 15 32 16Q17 17 16 32Q15 17 0 16Q15 15 16 0Z"/><circle class="q-dot" cx="16" cy="16" r="1.6"/></svg>';
  document.body.append(el);
  document.documentElement.classList.add('has-quill');
  const HOT = 'a,button,[role=button],label,summary,input[type=range]';
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      el.classList.add('on');
      const t = e.target.closest ? e.target : null;
      el.classList.toggle('hot', !!t?.closest(HOT));
      el.classList.toggle('inv', !!t?.closest('.choice,.go-contact,#reveal'));
    },
    { passive: true },
  );
  addEventListener('pointerdown', () => el.classList.add('press'));
  addEventListener('pointerup', () => el.classList.remove('press'));
  document.documentElement.addEventListener('mouseleave', () => el.classList.remove('on'));
  const exp = document.getElementById('exposure'); // top-layer dialog would hide the cursor
  if (exp) {
    new MutationObserver(() => (exp.open ? exp : document.body).append(el)).observe(exp, {
      attributes: true,
      attributeFilter: ['open'],
    });
  }
})();
