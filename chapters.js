function element(tag, txt, cl) {
  const el = document.createElement(tag);
  if (txt != null) el.textContent = txt;
  if (cl) el.className = cl;
  return el;
}
function renderJournal(page, index) {
  const notes = archiveData.journal,
    article = notes[index];
  const same = page.querySelector('.book');
  if (!same) {
    page.innerHTML = `<div class="book"><aside class="journal-side">
   <div class="rubric">II <i></i> JOURNAL</div>
   <h1>随笔</h1><nav class="journal-nav" aria-label="随笔目录"></nav>
   <img src="${plateURL('scene-journal')}" class="folio-arch" alt="">
  </aside>
  <article class="reading" tabindex="0" aria-live="polite"></article></div>`;
    notes.forEach((item, n) => {
      const link = element('a');
      link.href = '#journal/' + (n + 1);
      link.append(element('em', pad(n + 1)), element('span', item.title));
      link.insertAdjacentHTML('beforeend', icon('arrow'));
      $('.journal-nav').append(link);
    });
  }
  $$('.journal-nav a').forEach((a, n) => {
    if (n === index) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const leaf = element('div', null, 'leaf');
  const controls = element('nav', null, 'read-controls');
  controls.setAttribute('aria-label', '切换文章');
  controls.innerHTML = `<a href="#journal/${((index + notes.length - 1) % notes.length) + 1}">${icon('arrow')} 上一篇</a>${icon('cross')}<a href="#journal/${((index + 1) % notes.length) + 1}">下一篇 ${icon('arrow')}</a>`;
  const head = element('div', null, 'read-meta');
  head.append(
    element('span', article.type + '　/　' + article.date),
    element('i', pad(index + 1) + '   /   ' + pad(notes.length)),
  );
  leaf.append(head, element('h2', article.title), ...article.paragraphs.map((s) => element('p', s)), controls);
  const reader = $('.reading');
  reader.replaceChildren(leaf);
  reader.scrollTop = 0;
  page.scrollTop = 0;
  if (same && matchMedia('(max-width: 800px), (max-aspect-ratio: 17/20)').matches)
    page.scrollTop = reader.offsetTop - 6;
}
function landing(container, section, eyebrow) {
  container.innerHTML = `<div class="single">
  <div class="chapter-art" aria-hidden="true"><div class="construction"></div><img src="${plateURL('scene-' + section)}" alt="">${icon('cross')}</div>
  <div class="chapter-text"><div class="rubric">${eyebrow}</div></div></div>`;
  return container.querySelector('.chapter-text');
}
function renderProfile(page) {
  const copy = landing(page, 'profile', 'III <i></i> PROFILE');
  const text = element('div', null, 'bio');
  copy.append(element('h1', archiveData.author), text);
  text.append(...archiveData.about.map((s) => element('p', s)));
  const tabs = element('div', null, 'practice');
  const detail = element('p', null, 'practice-text');
  detail.setAttribute('aria-live', 'polite');
  const button = element('a', '联系我', 'go-contact');
  button.href = '#contact';
  button.insertAdjacentHTML('beforeend', icon('arrow'));
  archiveData.practices.forEach((item, i) => {
    const b = element('button', item.name);
    b.onclick = () => {
      Array.from(tabs.children).forEach((t) => t.setAttribute('aria-pressed', String(b === t)));
      detail.replaceChildren(element('span', item.text));
    };
    tabs.append(b);
  });
  copy.append(tabs, detail, button);
  tabs.firstChild.click();
}
function renderContact(page) {
  const copy = landing(page, 'contact', 'IV <i></i> CONTACT');
  copy.append(element('h1', '来信'), element('em', 'Correspondence'));
  const dest = element('a', archiveData.email, 'mail');
  dest.href = 'mailto:' + archiveData.email;
  copy.append(dest);
  const links = element('div', null, 'mail-links');
  const write = element('a', '写邮件', 'go-contact');
  write.href = dest.href;
  write.insertAdjacentHTML('beforeend', icon('arrow'));
  const button = element('button', '复制邮箱');
  button.insertAdjacentHTML('beforeend', icon('copy'));
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(archiveData.email);
      toast('邮箱已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(dest);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      const copied = document.execCommand('copy');
      toast(copied ? '邮箱已复制' : '已选中地址，请手动复制');
      if (copied) sel.removeAllRanges();
    }
  };
  links.append(write, button);
  copy.append(links);
}
