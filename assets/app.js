(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Monta cada projeto com uma miniatura ao vivo (iframe reduzido)
  for (const p of window.PROJECTS) {
    const list = document.getElementById('list-' + p.g);
    const el = document.createElement('article');
    el.className = 'proj';
    el.innerHTML = `
      <a class="shot" href="${p.path}" aria-label="Abrir ${esc(p.name)}">
        <span class="bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''))}.exemplo</span></span>
        <span class="frame"><iframe src="${p.path}" title="Prévia de ${esc(p.name)}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></span>
      </a>
      <div class="meta">
        <div class="name">
          <h3><a href="${p.path}">${esc(p.name)}</a></h3>
          <span class="seg">${esc(p.seg)}</span>
        </div>
        <span class="swatch" aria-hidden="true">${p.colors.map(c => `<i style="background:${c}"></i>`).join('')}</span>
      </div>
      <p>${esc(p.desc)}</p>
      <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
    list.appendChild(el);
  }

  // Ajusta a escala das miniaturas ao tamanho do cartão
  const W = 1280;
  const fit = f => { const w = f.clientWidth; f.style.setProperty('--s', w / W); };
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  document.querySelectorAll('.frame').forEach(f => { fit(f); ro.observe(f); });

  // Filtro por categoria
  const btns = document.querySelectorAll('.filter button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.group').forEach(g => {
      g.hidden = !(b.dataset.f === 'all' || g.dataset.g === b.dataset.f);
    });
  }));
})();
