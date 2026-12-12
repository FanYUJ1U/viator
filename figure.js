const archiveData = window.archive;
const chapters = [
  ['works', 'Works', '作品', 'The Wing', 'I'],
  ['journal', 'Journal', '随笔', 'The Gate', 'II'],
  ['profile', 'Profile', '关于', 'The Sphere', 'III'],
  ['contact', 'Contact', '联系', 'The Letter', 'IV'],
];
const id = (name) => document.getElementById(name);
const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const pad = (n) => String(n).padStart(2, '0');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
window.plateURL = (n) => window.plateFiles?.[n] || 'assets/' + n + '.webp';
const hero = document.querySelector('.scene');
function ticks(x, y, r, len, n, min = 0, max = 360) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    if (a < min || a > max) continue;
    const at = (b) => [
      (x + Math.sin((a * Math.PI) / 180) * b).toFixed(1),
      (y - Math.cos((a * Math.PI) / 180) * b).toFixed(1),
    ];
    d += 'M' + at(r) + 'L' + at(r + len * (i % 15 === 0 ? 3.6 : i % 5 === 0 ? 2 : 1));
  }
  return '<path stroke-width=".88" d="' + d + '"/>';
}
function makeScene() {
  const guide = hero.querySelector('.diagram'),
    art = hero.querySelector('.sheet');
  const rule = (x, y, l = 10) =>
    '<path d="M' + (x - l) + ' ' + y + 'h' + l * 2 + ' M' + x + ' ' + (y - l) + 'v' + l * 2 + '"/>';
  guide.innerHTML = `<svg viewBox="0 0 1000 1000" class="plan" fill="none" stroke="currentColor">
 <defs><path id="type-arc" d="M302 287a408 408 0 1 1 816 0"/></defs>
 <g stroke-width=".75" opacity=".56">
 <path d="M-265 287H1250 M-50 420H1176 M710 -134V1140M463 -97V1037M189 39V928" stroke-dasharray="6 4 1 4"/>
 <path d="M-290 830L1210 32M-274 811L1209 24 M-270 95L1570 849M910 -50L829 1031 M-95 905H1197"/>
 <circle cx="710" cy="287" r="350"/><circle cx="710" cy="287" r="483" stroke-dasharray="3 6"/>
 <circle cx="465" cy="477" r="546"/>
 <path d="M-85 804Q372 1130 1304 482 M-78 799Q509 1067 1248 651" />
 </g>
 <g class="scheme" transform="translate(710 287)">
 <circle r="279" stroke-width="1.2"/><circle r="288" stroke-width=".85" stroke-dasharray="1 5"/>
 <circle r="320" stroke-width=".65"/>
 <g class="rotor">${ticks(0, 0, 320, 7, 240, 40, 215)}${ticks(0, 0, 320, 5, 240, 255, 352)}
 <path d="M320 0h33M-320 0h-33M0 -320V-356M0 320V359"/>
 <path d="M320 5l-9 -5 9 -5Z" fill="currentColor"/><circle cy="320" r="5" fill="currentColor"/>
 </g></g>
 <g stroke-width="1.15">${rule(710, 637)}${rule(463, 905)}${rule(1005, 420)}${rule(939, 287)}${rule(189, 287)}${rule(1060, 287, 19)}${rule(189, 905)}
 <path d="M-102 183h149l140 104M811 712h170l87 -89 M1018 850h85l35 35 M710 761V935"/>
 <circle cx="811" cy="712" r="4" fill="currentColor"/><circle cx="981" cy="712" r="4" fill="currentColor"/>
 </g>
 <g font-family="EB,serif" stroke="none" fill="currentColor" font-style="italic">
 <text x="1084" y="275" font-size="25">Y₁</text><text x="992" y="447" font-size="22">X</text>
 <text x="976" y="741" font-size="27">A₂</text><text x="722" y="945" font-size="30">Ω</text>
 <text x="420" y="930" font-size="20">x₁</text>
 </g>
 <g transform="translate(965 782)">
 <circle r="44" stroke-width=".7"/><circle r="28" stroke-dasharray="1 3"/>${rule(0, 0, 60)}
 <path d="M-44 0Q0 -2 0 -44 Q2 0 44 0 Q0 2 0 44 Q-2 0 -44 0Z" fill="currentColor"/></g>
 </svg>`;
  art.innerHTML = chapters
    .map(
      ([key], i) =>
        `<div class="print p-${key}${i ? '' : ' live'}"><img src="${plateURL('scene-' + key)}" alt="" draggable="false" fetchpriority="${i ? 'low' : 'high'}"></div>`,
    )
    .join('');
  hero.querySelector('.reticle').innerHTML = `<svg viewBox="0 0 1000 1000" fill="none" stroke="currentColor">
 <path d="M504 318h35v-33M504 395h35v33M650 284v34h36 M650 426v-31h38M593 274V178H314L245 109" stroke-width="1" opacity=".6"/>
 <circle cx="315" cy="178" r="3" fill="currentColor"/>
 <path d="M58 727L322 600L465 600M322 584v32M318 596l8 8M326 596l-8 8" stroke-width=".9"/>
 <g transform="translate(710 287)"><g class="satellite"><path d="M-343 -4L-334 0 -343 4Z" fill="currentColor"/><circle cx="333" r="10" fill="var(--paper)"/><circle cx="333" r="4" fill="currentColor"/></g></g>
 </svg>`;
}
function buildIntro() {
  const art = plateURL('scene-works');
  const mark = id('overture').querySelector('.orbis');
  mark.innerHTML = `<svg viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor">
   <g class="orbit-open"><circle r="348"/><circle r="320" stroke-width="2"/><circle r="305" stroke-dasharray="3 5"/>${ticks(0, 0, 320, 9, 180)}
   <ellipse rx="470" ry="99" transform="rotate(-23)"/><ellipse rx="459" ry="150" transform="rotate(27)"/>
   <circle cx="348" r="8" fill="currentColor"/><path d="M-480 0H480M0 -470V470"/></g>
   <path d="M0 -253Q2 -4 146 0 Q0 3 0 253 Q-2 4 -146 0 Q-2 -4 0 -253Z" fill="currentColor"/>
 </svg>`;
  id('overture').querySelector('.act-ink').innerHTML = Array.from(
    { length: 6 },
    (_, i) => `<img src="${art}" alt="" style="--n:${i};--y:${i % 2 ? -1 : 1}">`,
  ).join('');
}
makeScene();
buildIntro();
