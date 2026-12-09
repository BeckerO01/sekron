(() => {
  const scene = document.getElementById('scene');
  const beam = document.getElementById('beam');
  const arm = document.getElementById('arm');
  const head = document.getElementById('head');
  const pupils = document.getElementById('pupils');
  const tip = document.getElementById('tip');
  const lit = document.querySelector('.digits--lit');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BASE = Math.atan2(168 - 150, 44 - 112) * 180 / Math.PI; // ângulo do braço desenhado
  let target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };

  function autoTarget(time) {
    // a lanterna "varre" o 404 de um lado para o outro
    const r = lit.getBoundingClientRect(), s = scene.getBoundingClientRect();
    return {
      x: r.left - s.left + r.width * (0.5 + 0.42 * Math.sin(time * 0.0007)),
      y: r.top - s.top + r.height * (0.5 + 0.18 * Math.sin(time * 0.0016)),
    };
  }

  // A lanterna só varre o 404 sozinha (não segue o mouse)
  function frame(now) {
    target = autoTarget(now);
    if (!cur.x) cur = { ...target };
    cur.x += (target.x - cur.x) * 0.08;
    cur.y += (target.y - cur.y) * 0.08;

    const s = scene.getBoundingClientRect();
    // gira o braço em direção ao alvo (limitado)
    const shoulder = arm.ownerSVGElement.createSVGPoint();
    shoulder.x = 110; shoulder.y = 152;
    const sp = shoulder.matrixTransform(arm.ownerSVGElement.getScreenCTM());
    const ang = Math.atan2(cur.y - (sp.y - s.top), cur.x - (sp.x - s.left)) * 180 / Math.PI;
    let delta = ang - BASE;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    delta = Math.max(-38, Math.min(30, delta));
    arm.style.transform = `rotate(${delta}deg)`;
    head.style.transform = `rotate(${delta * 0.15}deg)`;
    pupils.style.transform = `translate(${-3}px, ${Math.max(-2, Math.min(2, delta * 0.08))}px)`;

    // facho de luz saindo da ponta da lanterna
    const tp = tip.getBoundingClientRect();
    const ox = tp.left + tp.width / 2 - s.left, oy = tp.top + tp.height / 2 - s.top;
    const len = Math.hypot(cur.x - ox, cur.y - oy) + 120;
    const bAng = Math.atan2(cur.y - oy, cur.x - ox) * 180 / Math.PI;
    beam.style.left = ox + 'px';
    beam.style.top = oy + 'px';
    beam.style.width = len + 'px';
    beam.style.transform = `rotate(${bAng}deg)`;

    // ilumina o 404 onde o facho bate
    const lr = lit.getBoundingClientRect();
    lit.style.setProperty('--lx', (cur.x - (lr.left - s.left)) + 'px');
    lit.style.setProperty('--ly', (cur.y - (lr.top - s.top)) + 'px');
    scene.style.setProperty('--lx', cur.x + 'px');
    scene.style.setProperty('--ly', cur.y + 'px');

    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
