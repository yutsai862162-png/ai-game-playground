(() => {
  const d = document, r = d.documentElement, q = /[?&]notch=(\d+)/.exec(location.search);
  if (q) { const w = () => { const l = innerWidth > innerHeight, s = r.style; s.setProperty('--sl', l ? q[1] + 'px' : '0px'); s.setProperty('--sr', l ? q[1] + 'px' : '0px'); s.setProperty('--sb', l ? '21px' : '34px'); }; w(); addEventListener('resize', w); }
  const req = r.requestFullscreen || r.webkitRequestFullscreen, ok = req && (d.fullscreenEnabled || d.webkitFullscreenEnabled);
  if (!ok || navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches) return;
  const cur = () => d.fullscreenElement || d.webkitFullscreenElement, bs = [], name = () => bs.forEach(b => { b.textContent = cur() ? '離開全螢幕' : '全螢幕'; });
  const make = (host, cls, before) => { const h = d.querySelector(host); if (!h) return; const b = d.createElement('button'); b.type = 'button'; b.className = cls; b.onclick = async () => { try { await (cur() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : req.call(r)); } catch { bs.forEach(b => b.remove()); } }; bs.push(b); before ? h.insertBefore(b, h.querySelector(before)) : h.append(b); };
  make('#title', 'fsb'); make('#msheet .mbtns', 'wide'); make('#menu > .in', 'big sub', '.row');
  d.addEventListener('fullscreenchange', name); d.addEventListener('webkitfullscreenchange', name); name();
})();
