function element(tag, txt, cl) {
  const el = document.createElement(tag);
  if (txt != null) el.textContent = txt;
  if (cl) el.className = cl;
  return el;
}

async function copyWithFallback(value, label, fallbackNode) {
  try {
    await navigator.clipboard.writeText(value);
    toast(label + '已复制');
  } catch {
    if (fallbackNode) {
      const range = document.createRange();
      range.selectNodeContents(fallbackNode);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      const copied = document.execCommand('copy');
      toast(copied ? label + '已复制' : '已选中，请手动复制');
      if (copied) sel.removeAllRanges();
    } else {
      toast(value);
    }
  }
}

// Editorial line breaks and emphasis are separate from the original copy.
const noteLayout = {
  'METHOD · 01': {
    label: 'AIGC 视频工作流与质控',
    secondLine: '与质控方法论',
    highlights: ['产品结构飘移与包装文字畸变', '严格几何与字体约束', '现象 → 影响 → 修改动作'],
  },
  'METHOD · 02': {
    label: '品牌规范与电商详情页',
    secondLine: '品牌规范与高转化详情体系',
    highlights: ['信息阅读秩序', '可复用模板', '栅格与尺度逻辑'],
  },
  'METHOD · 03': {
    label: 'Vibe Coding 与 AI Agent',
    secondLine: '自动化设计工作流',
    highlights: ['静态视觉稿', 'AI Agent 工作流', '核心创意方向与细节打磨'],
  },
};

function noteParagraph(text, phrase) {
  const p = element('p', text);
  if (phrase && text.includes(phrase)) {
    const start = text.indexOf(phrase);
    p.replaceChildren(text.slice(0, start), element('strong', phrase, phrase.includes('→') ? 'note-steps' : ''), text.slice(start + phrase.length));
  }
  return p;
}

function renderJournal(page, index) {
  const notes = archiveData.journal,
    article = notes[index];
  const same = page.querySelector('.book');
  if (!same) {
    page.innerHTML = `<div class="book"><aside class="journal-side">
   <div class="rubric">II <i></i> METHOD NOTES</div>
   <h1>札记</h1><nav class="journal-nav" aria-label="札记目录"></nav>
   <img src="${plateURL('scene-journal')}" class="folio-arch" alt="">
  </aside>
  <article class="reading" tabindex="0" aria-live="polite"></article></div>`;
    notes.forEach((item, n) => {
      const link = element('a');
      link.href = '#journal/' + (n + 1);
      link.setAttribute('aria-label', item.title);
      link.append(element('em', pad(n + 1)), element('span', noteLayout[item.date]?.label || item.title));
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
  const layout = noteLayout[article.date];
  const title = element('h2', article.title);
  if (layout && article.title.endsWith(layout.secondLine)) {
    title.replaceChildren(article.title.slice(0, -layout.secondLine.length), element('span', layout.secondLine));
  }
  const paragraphs = article.paragraphs.map((text, n) => noteParagraph(text, layout?.highlights[n]));
  leaf.append(head, title, ...paragraphs, controls);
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
  const titleEl = element('h1', archiveData.author);
  const subEl = element('div', archiveData.authorEn, 'profile-sub');
  const metaGrid = element('div', null, 'profile-meta');
  metaGrid.innerHTML = `
    <div class="profile-meta-item"><small>教育背景</small><strong>${archiveData.education}</strong></div>
    <div class="profile-meta-item"><small>到岗时间</small><strong>${archiveData.availability}</strong></div>
  `;
  const text = element('div', null, 'bio');
  text.append(...archiveData.about.map((s) => element('p', s)));

  const tabs = element('div', null, 'practice');
  const detail = element('div', null, 'practice-text');
  detail.setAttribute('aria-live', 'polite');

  archiveData.practices.forEach((item) => {
    const b = element('button', item.name);
    b.onclick = () => {
      Array.from(tabs.children).forEach((t) => t.setAttribute('aria-pressed', String(b === t)));
      const tools = element('span', item.tools, 'practice-tools');
      const desc = element('span', item.text);
      detail.replaceChildren(tools, desc);
    };
    tabs.append(b);
  });

  const intentBox = element('div', null, 'intent-box');
  intentBox.innerHTML = `
    <div><em>目标方向</em><span>${archiveData.intentRoles}</span></div>
    <div><em>期望城市</em><span>${archiveData.intentCities}</span></div>
  `;

  const button = element('a', '联系我', 'go-contact');
  button.href = '#contact';
  button.insertAdjacentHTML('beforeend', icon('arrow'));

  copy.append(titleEl, subEl, metaGrid, text, tabs, detail, intentBox, button);
  tabs.firstChild.click();
}

function renderContact(page) {
  const copy = landing(page, 'contact', 'IV <i></i> CONTACT');
  copy.append(element('h1', '来信'), element('em', 'Correspondence'));
  const dest = element('a', archiveData.email, 'mail');
  dest.href = 'mailto:' + archiveData.email;
  const phoneEl = element('div', 'TEL · ' + archiveData.phone, 'contact-phone');
  copy.append(dest, phoneEl);

  const links = element('div', null, 'mail-links');
  const write = element('a', '写邮件', 'go-contact');
  write.href = dest.href;
  write.insertAdjacentHTML('beforeend', icon('arrow'));

  const copyMailBtn = element('button', '复制邮箱');
  copyMailBtn.insertAdjacentHTML('beforeend', icon('copy'));
  copyMailBtn.onclick = () => copyWithFallback(archiveData.email, '邮箱', dest);

  const copyPhoneBtn = element('button', '复制电话');
  copyPhoneBtn.insertAdjacentHTML('beforeend', icon('copy'));
  copyPhoneBtn.onclick = () => copyWithFallback(archiveData.phone, '电话', phoneEl);

  const ghLink = element('a', 'GitHub ↗', 'contact-ext');
  ghLink.href = archiveData.github;
  ghLink.target = '_blank';
  ghLink.rel = 'noopener noreferrer';

  links.append(write, copyMailBtn, copyPhoneBtn, ghLink);

  const xNote = element('p', archiveData.xNote, 'contact-note');
  copy.append(links, xNote);
}
