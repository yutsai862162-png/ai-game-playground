window.G = window.G || {};
(() => {
  const C = G.cast = { list: [{ n: '小滿', sk: '順風耳', how: '七秒內聽得到月亮先生在哪，跑得快一點', f: 's/girl.json', img: 'cam/who0.webp', co: '#d8473c', rb: 0 }, { n: '小妘', sk: '隱形', how: '三秒內月亮先生看不到你', f: 's/kid1.json', img: 'cam/who1.webp', co: '#e6b431', rb: 1, see: .92, anime: {} }, { n: '又又', sk: '瞬間移動', how: '一下子閃到前面', f: 's/kid2.json', img: 'cam/who2.webp', co: '#62b272', rb: 4, anime: {} }, { n: '小玄', sk: '分身', how: '放一個假的自己騙月亮先生', f: 's/kid3.json', img: 'cam/who3.webp', co: '#f09cb4', rb: 5, see: 1.06, anime: {} }] }, KEY = 'xxm.who', L = C.list;
  C.pref = () => { let v = null; try { v = localStorage.getItem(KEY); } catch { } return v !== null && L[+v] ? +v : 0; }; C.keep = i => { try { localStorage.setItem(KEY, i); } catch { } };
  C.html = note => `<div class="cast" role="group" aria-label="選人物">${L.map((c, i) => { const [t, k] = note(i); return `<button type="button" data-c="${i}" class="${k}" style="--c:${c.co}" aria-pressed="${k === 'me'}"><img src="${c.img}" alt="" draggable="false"><b>${c.n}</b><small>${t}</small></button>`; }).join('')}</div>`;
  C.on = (el, f) => { el.onclick = e => { const b = e.target.closest('[data-c]'); if (b) f(+b.dataset.c, b); }; };
})();
