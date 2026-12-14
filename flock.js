(() => {
  const rand = (a, b) => a + Math.random() * (b - a);
  const NS = 'http://www.w3.org/2000/svg';
  const LEFT = 'M56 40C44 28 26 19 3 15C12 22 15 26 9 28C21 30 25 34 19 37C31 41 44 45 57 47Z';
  const RIGHT = 'M64 40C76 28 94 19 117 15C108 22 105 26 111 28C99 30 95 34 101 37C89 41 76 45 63 47Z';
  const BODY =
    'M60 22C63.5 22 65.5 25 65 29C67 33 67.5 40 66.5 48C65.5 56 63 61 64.5 64L67 76L60 71L53 76L55.5 64C57 61 54.5 56 53.5 48C52.5 40 53 33 55 29C54.5 25 56.5 22 60 22Z';

  window.releaseFlock = (host, dir = 1) => {
    if (!host) return;
    const mobile = innerWidth < 800;
    const count = mobile ? 9 : 16;
    const nearCount = mobile ? 2 : 3;
    const fCount = mobile ? 3 : 5;
    const nodes = [];
    const rtl = dir < 0;

    for (let i = 0; i < count; i++) {
      const near = i < nearCount;
      const cobalt = !near && i % 5 === 4;
      const w = (near ? rand(90, 140) : rand(26, 58)) * (mobile ? 0.7 : 1);
      let x0 = rand(-34, -8);
      const y0 = rand(35, 115);
      let x1 = x0 + rand(125, 150);
      const y1 = y0 - rand(60, 90);
      let xm = (x0 + x1) / 2;
      const ym = (y0 + y1) / 2 + rand(-6, 10);
      if (rtl) {
        x0 = 100 - x0;
        xm = 100 - xm;
        x1 = 100 - x1;
      }
      const ang = (Math.atan2((y1 - y0) * innerHeight, (x1 - x0) * innerWidth) * 180) / Math.PI + 90;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 120 84');
      svg.setAttribute('class', 'dove' + (near ? ' near' : '') + (cobalt ? ' cobalt' : ''));
      svg.innerHTML = `<g class="wing"><path d="${LEFT}"/></g><g class="wing"><path d="${RIGHT}"/></g><path d="${BODY}"/>`;
      const s = svg.style;
      s.setProperty('--w', w.toFixed(1) + 'px');
      s.setProperty('--x0', x0.toFixed(2) + 'vw');
      s.setProperty('--y0', y0.toFixed(2) + 'vh');
      s.setProperty('--xm', xm.toFixed(2) + 'vw');
      s.setProperty('--ym', ym.toFixed(2) + 'vh');
      s.setProperty('--x1', x1.toFixed(2) + 'vw');
      s.setProperty('--y1', y1.toFixed(2) + 'vh');
      s.setProperty('--r', (ang + rand(-8, 8)).toFixed(1) + 'deg');
      s.setProperty('--r2', (ang + rand(-12, 12)).toFixed(1) + 'deg');
      s.setProperty('--dur', (near ? rand(950, 1150) : rand(1200, 1500)).toFixed(0) + 'ms');
      s.setProperty('--delay', rand(0, 300).toFixed(0) + 'ms');
      s.setProperty('--flap', (near ? rand(0.42, 0.5) : rand(0.26, 0.36)).toFixed(2) + 's');
      s.setProperty('--o', (near ? 0.96 : rand(0.62, 0.88)).toFixed(2));
      const flapDelay = -rand(0, 0.4).toFixed(2) + 's';
      svg.querySelectorAll('.wing').forEach((g) => (g.style.animationDelay = flapDelay));
      nodes.push(svg);
      host.append(svg);
    }

    for (let i = 0; i < fCount; i++) {
      const f = document.createElementNS(NS, 'svg');
      f.setAttribute('viewBox', '-10 -30 20 60');
      f.setAttribute('class', 'feather');
      f.innerHTML = '<path d="M0 -24C5 -14 6 6 0 24C-6 6 -5 -14 0 -24Z"/><path d="M0 -24V28" fill="none"/>';
      const s = f.style;
      s.width = rand(14, 26).toFixed(1) + 'px';
      s.setProperty('--fx', rand(15, 85).toFixed(1) + 'vw');
      s.setProperty('--fy', rand(-5, 30).toFixed(1) + 'vh');
      s.setProperty('--fr', rand(-40, 40).toFixed(1) + 'deg');
      s.setProperty('--fd', rand(1100, 1600).toFixed(0) + 'ms');
      s.setProperty('--fdelay', rand(250, 520).toFixed(0) + 'ms');
      nodes.push(f);
      host.append(f);
    }

    setTimeout(() => nodes.forEach((n) => n.remove()), 2000);
  };
})();
