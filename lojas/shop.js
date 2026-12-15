/* Motor comum das lojas do portfólio: vitrine com filtros, sacola, frete por CEP, cupom e checkout simulado.
   Nenhum pagamento é feito: o pedido termina numa tela de confirmação de demonstração. */
(function () {
  const mem = {};
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vars = p => (p.variants || []).map(v => typeof v === 'string' ? { n: v, d: 0 } : v);

  window.Shop = { brl, store, init(cfg) {
    const P = cfg.products, byId = Object.fromEntries(P.map(p => [p.id, p])), K = cfg.key;
    const free = cfg.free || 299, express = cfg.express || 18;
    let cat = '', q = '', sort = 'rel'; const chips = new Set();
    let cart = store.get(K + '-cart', []).filter(i => byId[i.id]);
    let extras = store.get(K + '-extras', {}), coupon = store.get(K + '-coupon', ''), cep = store.get(K + '-cep', '');
    const save = () => { store.set(K + '-cart', cart); store.set(K + '-extras', extras); store.set(K + '-coupon', coupon); store.set(K + '-cep', cep); };

    document.body.insertAdjacentHTML('beforeend',
      '<dialog id="pd" class="sh-dlg" aria-labelledby="pd-t"></dialog>' +
      '<dialog id="cart" class="sh-drawer" aria-labelledby="cart-t"></dialog>' +
      '<dialog id="co" class="sh-dlg" aria-labelledby="co-t"></dialog>' +
      '<div id="sh-toast" class="sh-toast" role="status"></div>');

    let tt;
    const toast = m => { const t = $('#sh-toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); };
    const art = (p, big) => `<div class="art ${p.art}${big ? ' big' : ''}" style="--a:${p.c[0]};--b:${p.c[1]};--c:${p.c[2] || p.c[1]}" aria-hidden="true"></div>`;
    const unit = i => byId[i.id].price + (vars(byId[i.id])[i.v]?.d || 0);
    const count = () => cart.reduce((s, i) => s + i.qty, 0);

    // ---------- vitrine ----------
    if ($('#cats')) {
      $('#cats').innerHTML = [['', 'Tudo'], ...cfg.cats].map(([id, l], i) => `<button type="button" data-cat="${id}" aria-pressed="${i === 0}">${l}</button>`).join('');
      $('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $('#cats').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); grid(); });
    }
    if ($('#chips') && cfg.chips) {
      $('#chips').innerHTML = cfg.chips.map(c => `<button type="button" data-chip="${c.id}" aria-pressed="false">${c.label}</button>`).join('');
      $('#chips').addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (!b) return; const id = b.dataset.chip; chips.has(id) ? chips.delete(id) : chips.add(id); b.setAttribute('aria-pressed', chips.has(id)); grid(); });
    }
    if ($('#search')) $('#search').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); grid(); });
    if ($('#sort')) $('#sort').addEventListener('change', e => { sort = e.target.value; grid(); });

    function list() {
      const l = P.filter(p => (!cat || p.cat === cat) &&
        (!q || [p.name, p.sub, p.desc].join(' ').toLowerCase().includes(q)) &&
        [...chips].every(c => cfg.chips.find(x => x.id === c).test(p)));
      if (sort === 'menor') l.sort((a, b) => a.price - b.price);
      if (sort === 'maior') l.sort((a, b) => b.price - a.price);
      if (sort === 'nome') l.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
      return l;
    }
    const card = p => { const vs = vars(p); return `<article class="pcard">
      <button type="button" class="pimg" data-open="${p.id}" aria-label="Ver detalhes de ${esc(p.name)}">${art(p)}${p.badge ? `<span class="badge">${p.badge}</span>` : ''}</button>
      <div class="pinfo"><h3>${p.name}</h3>${p.sub ? `<p class="psub">${p.sub}</p>` : ''}
      <p class="pprice">${vs.some(v => v.d) ? 'a partir de ' : ''}${p.old ? `<s>${brl(p.old)}</s> ` : ''}${brl(p.price)}</p>
      ${vs.length ? `<button type="button" class="padd" data-open="${p.id}">Escolher ${(cfg.variantLabel || 'opção').toLowerCase()}</button>` : `<button type="button" class="padd" data-add="${p.id}">Adicionar à sacola</button>`}</div></article>`; };
    function grid() {
      const l = list();
      if ($('#count')) $('#count').textContent = `${l.length} ${l.length === 1 ? 'produto' : 'produtos'}`;
      $('#grid').innerHTML = l.length ? l.map(card).join('') : '<p class="sh-empty">Nada encontrado com esses filtros. <button type="button" class="sh-link" data-clear>Limpar filtros</button></p>';
    }
    $('#grid').addEventListener('click', e => {
      const o = e.target.closest('[data-open]'), a = e.target.closest('[data-add]');
      if (o) openP(o.dataset.open);
      if (a) add(a.dataset.add, 0, 1);
      if (e.target.closest('[data-clear]')) {
        cat = ''; q = ''; chips.clear();
        if ($('#search')) $('#search').value = '';
        document.querySelectorAll('#cats button').forEach((x, i) => x.setAttribute('aria-pressed', i === 0));
        document.querySelectorAll('#chips button').forEach(x => x.setAttribute('aria-pressed', 'false'));
        grid();
      }
    });

    // ---------- produto ----------
    let cur = null, curV = 0, curQ = 1;
    function openP(id) {
      cur = byId[id]; const vs = vars(cur);
      curV = vs.findIndex(v => !(cur.out || []).includes(v.n)); if (curV < 0) curV = 0; curQ = 1;
      const p = cur;
      $('#pd').innerHTML = `<div class="pd-in"><button type="button" class="sh-x" data-close aria-label="Fechar">×</button>${art(p, true)}
        <div class="pd-txt"><h2 id="pd-t">${p.name}</h2>${p.sub ? `<p class="psub">${p.sub}</p>` : ''}<p class="pd-price" id="pd-price"></p><p>${p.desc || ''}</p>
        ${vs.length ? `<fieldset class="sh-vars"><legend>${cfg.variantLabel || 'Opção'}</legend>${vs.map((v, i) => { const out = (p.out || []).includes(v.n); return `<label class="vopt${out ? ' out' : ''}"><input type="radio" name="pv" value="${i}" ${i === curV ? 'checked' : ''} ${out ? 'disabled' : ''}><span>${v.n}${v.d ? ` <small>+${brl(v.d)}</small>` : ''}${out ? ' <small>esgotado</small>' : ''}</span></label>`; }).join('')}</fieldset>` : ''}
        ${p.note ? `<p class="pd-note">${p.note}</p>` : ''}
        <div class="pd-buy"><div class="qty" role="group" aria-label="Quantidade"><button type="button" data-q="-1" aria-label="Diminuir quantidade">−</button><output id="pd-q">1</output><button type="button" data-q="1" aria-label="Aumentar quantidade">+</button></div>
        <button type="button" class="sh-btn" id="pd-add"></button></div></div></div>`;
      price(); $('#pd').showModal();
    }
    function price() { const v = cur.price + (vars(cur)[curV]?.d || 0); $('#pd-price').textContent = brl(v); $('#pd-q').textContent = curQ; $('#pd-add').textContent = `Adicionar · ${brl(v * curQ)}`; }
    $('#pd').addEventListener('change', e => { if (e.target.name === 'pv') { curV = +e.target.value; price(); } });
    $('#pd').addEventListener('click', e => {
      if (e.target === $('#pd') || e.target.closest('[data-close]')) return $('#pd').close();
      const qb = e.target.closest('[data-q]'); if (qb) { curQ = Math.min(10, Math.max(1, curQ + +qb.dataset.q)); price(); }
      if (e.target.closest('#pd-add')) { add(cur.id, curV, curQ); $('#pd').close(); }
    });

    function add(id, v, qty) {
      const l = cart.find(i => i.id === id && i.v === v);
      if (l) l.qty = Math.min(10, l.qty + qty); else cart.push({ id, v, qty });
      save(); badge(); toast(`${byId[id].name} na sacola`);
    }
    function badge() { const n = count(); document.querySelectorAll('[data-cart-count]').forEach(b => b.textContent = n); }

    // ---------- totais ----------
    function shipFor(c, method) {
      if (method === 'retirada') return 0;
      const r = +c[0], base = (cfg.ship || [14.9, 19.9, 26.9])[r <= 3 ? 0 : r <= 6 ? 1 : 2];
      return method === 'expressa' ? base + express : base;
    }
    const days = c => { const r = +c[0]; return r <= 3 ? 2 : r <= 6 ? 4 : 7; };
    const du = n => `${n} ${n === 1 ? 'dia útil' : 'dias úteis'}`;
    function totals(method) {
      const sub = cart.reduce((s, i) => s + unit(i) * i.qty, 0);
      let ex = 0, pct = 0;
      (cfg.extras || []).forEach(e => { if (extras[e.id]) { if (e.price) ex += e.perItem ? e.price * count() : e.price; if (e.pct) pct += e.pct; } });
      const cp = coupon && cfg.coupons && cfg.coupons[coupon] ? cfg.coupons[coupon] : 0;
      const disc = Math.round(sub * (pct + cp)) / 100;
      const c = cep.replace(/\D/g, '');
      let ship = null;
      if (method === 'retirada') ship = 0;
      else if (c.length === 8) ship = (sub - disc >= free && method !== 'expressa') ? 0 : shipFor(c, method);
      return { sub, ex, disc, ship, total: Math.max(0, sub + ex - disc + (ship || 0)) };
    }

    // ---------- sacola ----------
    function openCart() { renderCart(); $('#cart').showModal(); }
    document.querySelectorAll('[data-open-cart]').forEach(b => b.addEventListener('click', openCart));
    function renderCart() {
      const keep = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
      const n = count(), t = totals('padrao');
      let body;
      if (!n) body = `<div class="cart-empty"><p>Sua sacola está vazia.</p><p style="margin-top:1rem"><button type="button" class="sh-btn" data-close data-k="go">Ver produtos</button></p></div>`;
      else {
        const left = free - (t.sub - t.disc);
        body = `<div class="free">${left > 0 ? `Faltam <b>${brl(left)}</b> para o frete grátis.` : '<b>Você ganhou frete grátis.</b>'}<div class="bar"><i style="width:${Math.min(100, (t.sub - t.disc) / free * 100)}%"></i></div></div>
        ${cart.map((i, x) => { const p = byId[i.id], v = vars(p)[i.v]; return `<div class="line">${art(p)}<div><b>${p.name}</b>${v ? `<small>${cfg.variantLabel || 'Opção'}: ${v.n}</small><br>` : ''}<small>${brl(unit(i))} cada</small></div>
          <div style="text-align:right"><div class="qty" role="group" aria-label="Quantidade de ${esc(p.name)}"><button type="button" data-l="${x}" data-d="-1" data-k="m${x}" aria-label="Diminuir">−</button><output>${i.qty}</output><button type="button" data-l="${x}" data-d="1" data-k="p${x}" aria-label="Aumentar">+</button></div><button type="button" class="rm" data-rm="${x}" data-k="r${x}">Remover</button></div></div>`; }).join('')}
        ${(cfg.extras || []).map(e => `<div class="box"><label class="ck"><input type="checkbox" data-ex="${e.id}" data-k="x${e.id}" ${extras[e.id] ? 'checked' : ''}><span><b>${e.label}</b>${e.hint ? `<br><small>${e.hint}</small>` : ''}</span></label>
          ${e.note && extras[e.id] ? `<label class="f"><span style="font-size:.88rem">Mensagem do cartão (opcional)</span><textarea data-note="${e.id}" maxlength="200">${esc(extras[e.id + '-msg'] || '')}</textarea></label>` : ''}</div>`).join('')}
        <div class="box"><label for="cp" style="font-weight:600;font-size:.9rem">Cupom</label><div class="row"><input id="cp" value="${esc(coupon)}" autocomplete="off" placeholder="${cfg.couponHint || 'Código'}"><button type="button" class="sh-btn alt" data-k="cpb" id="cpb">Aplicar</button></div><p class="msg ${coupon ? 'ok' : ''}" id="cpm" role="status">${coupon ? `Cupom ${coupon} aplicado: ${cfg.coupons[coupon]}% de desconto.` : ''}</p></div>
        <div class="box"><label for="cep" style="font-weight:600;font-size:.9rem">Calcular frete</label><div class="row"><input id="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${esc(cep)}" autocomplete="postal-code"><button type="button" class="sh-btn alt" data-k="cepb" id="cepb">Calcular</button></div><p class="msg" id="cepm" role="status">${t.ship != null ? (t.ship === 0 ? `Frete grátis, chega em até ${du(days(cep.replace(/\D/g, '')))}.` : `Entrega padrão em até ${du(days(cep.replace(/\D/g, '')))}.`) : ''}</p></div>`;
      }
      $('#cart').innerHTML = `<div class="cart-in"><div class="cart-h"><h2 id="cart-t">Sua sacola${n ? ` (${n})` : ''}</h2><button type="button" class="sh-x" data-close data-k="close" aria-label="Fechar sacola">×</button></div>
        <div class="cart-body">${body}</div>
        ${n ? `<div class="sum"><div><span>Subtotal</span><span>${brl(t.sub)}</span></div>${t.ex ? `<div><span>Adicionais</span><span>${brl(t.ex)}</span></div>` : ''}${t.disc ? `<div><span>Descontos</span><span>−${brl(t.disc)}</span></div>` : ''}
        <div><span>Frete</span><span>${t.ship == null ? 'informe o CEP' : t.ship === 0 ? 'grátis' : brl(t.ship)}</span></div>
        <div class="tot"><span>Total</span><span>${brl(t.total)}</span></div><button type="button" class="sh-btn" id="go-co" data-k="go-co">Finalizar compra</button></div>` : ''}</div>`;
      const f = keep && $(`#cart [data-k="${keep}"]`); if (f) f.focus();
    }
    function maskCep(e) { let v = e.target.value.replace(/\D/g, '').slice(0, 8); if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5); e.target.value = v; }
    $('#cart').addEventListener('input', e => {
      if (e.target.id === 'cep') maskCep(e);
      if (e.target.dataset.note) { extras[e.target.dataset.note + '-msg'] = e.target.value; save(); }
    });
    $('#cart').addEventListener('change', e => { if (e.target.dataset.ex) { extras[e.target.dataset.ex] = e.target.checked; save(); renderCart(); } });
    $('#cart').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.id === 'cp') { e.preventDefault(); $('#cpb').click(); }
      if (e.target.id === 'cep') { e.preventDefault(); $('#cepb').click(); }
    });
    $('#cart').addEventListener('click', e => {
      if (e.target === $('#cart') || e.target.closest('[data-close]')) return $('#cart').close();
      const d = e.target.closest('[data-d]'), r = e.target.closest('[data-rm]');
      if (d) { const l = cart[+d.dataset.l]; l.qty += +d.dataset.d; if (l.qty < 1) cart.splice(+d.dataset.l, 1); else l.qty = Math.min(10, l.qty); save(); badge(); renderCart(); }
      if (r) { const p = byId[cart[+r.dataset.rm].id]; cart.splice(+r.dataset.rm, 1); save(); badge(); renderCart(); toast(`${p.name} saiu da sacola`); }
      if (e.target.id === 'cpb') {
        const c = $('#cp').value.trim().toUpperCase();
        if (!c) { coupon = ''; save(); renderCart(); return; }
        if (cfg.coupons && cfg.coupons[c]) { coupon = c; save(); renderCart(); }
        else { $('#cpm').className = 'msg bad'; $('#cpm').textContent = 'Esse cupom não existe ou já venceu.'; }
      }
      if (e.target.id === 'cepb') {
        const c = $('#cep').value.replace(/\D/g, '');
        if (c.length !== 8) { $('#cepm').className = 'msg bad'; $('#cepm').textContent = 'Digite os 8 números do CEP.'; return; }
        cep = $('#cep').value; save(); renderCart();
      }
      if (e.target.id === 'go-co') { $('#cart').close(); openCo(); }
    });

    // ---------- checkout ----------
    let step = 0, data = { nome: '', email: '', tel: '', end: '', num: '', comp: '', metodo: 'padrao', pag: 'pix' };
    const STEPS = ['Seus dados', 'Entrega', 'Pagamento', 'Revisão'];
    function openCo() { step = 0; renderCo(); $('#co').showModal(); }
    const side = () => { const t = totals(data.metodo); return `<aside class="co-side" aria-label="Resumo do pedido"><b>Resumo</b>${cart.map(i => `<div><span>${i.qty}× ${byId[i.id].name}</span><span>${brl(unit(i) * i.qty)}</span></div>`).join('')}
      ${t.ex ? `<div><span>Adicionais</span><span>${brl(t.ex)}</span></div>` : ''}${t.disc ? `<div><span>Descontos</span><span>−${brl(t.disc)}</span></div>` : ''}${data.pag === 'pix' && step >= 2 ? `<div><span>Pix (5% off)</span><span>−${brl(t.total * .05)}</span></div>` : ''}
      <div><span>Frete</span><span>${t.ship == null ? 'a calcular' : t.ship === 0 ? 'grátis' : brl(t.ship)}</span></div><div class="tot"><span>Total</span><span>${brl(final())}</span></div></aside>`; };
    const final = () => { const t = totals(data.metodo); return data.pag === 'pix' && step >= 2 ? t.total * .95 : t.total; };
    const fld = (id, label, type = 'text', extra = '') => `<div class="f"><label for="co-${id}">${label}</label><input id="co-${id}" type="${type}" value="${esc(data[id])}" ${extra}><p class="msg" id="co-${id}-m"></p></div>`;
    function renderCo() {
      const c = cep.replace(/\D/g, '');
      let main;
      if (step === 0) main = `<div class="fs">${fld('nome', 'Nome completo', 'text', 'autocomplete="name"')}${fld('email', 'E-mail', 'email', 'autocomplete="email"')}${fld('tel', 'Celular com DDD', 'tel', 'autocomplete="tel" inputmode="tel"')}</div>`;
      if (step === 1) {
        const opts = [['padrao', 'Entrega padrão', c.length === 8 ? `até ${du(days(c))}` : 'informe o CEP'], ['expressa', 'Entrega expressa', c.length === 8 ? `até ${du(Math.max(1, days(c) - 2))}` : 'informe o CEP']];
        if (cfg.pickup) opts.push(['retirada', 'Retirar na loja', cfg.pickup]);
        main = `<div class="fs"><div class="two"><div class="f"><label for="co-cep">CEP</label><input id="co-cep" inputmode="numeric" maxlength="9" value="${esc(cep)}" autocomplete="postal-code"><p class="msg" id="co-cep-m"></p></div><div></div></div>
          <div class="two">${fld('end', 'Rua', 'text', 'autocomplete="address-line1"')}${fld('num', 'Número', 'text', 'inputmode="numeric"')}</div>${fld('comp', 'Complemento (opcional)')}
          <fieldset class="fs" style="border:0"><legend style="font-weight:700;margin-bottom:.4rem">Como quer receber</legend>${opts.map(([v, l, h]) => { const s = v === 'retirada' ? 0 : c.length === 8 ? totals(v).ship : null; return `<label class="opt"><input type="radio" name="met" value="${v}" ${data.metodo === v ? 'checked' : ''}><span>${l}<small>${h}</small></span><b>${s == null ? '' : s === 0 ? 'grátis' : brl(s)}</b></label>`; }).join('')}</fieldset></div>`;
      }
      if (step === 2) main = `<fieldset class="fs" style="border:0"><legend style="font-weight:700;margin-bottom:.4rem">Forma de pagamento</legend>
          ${[['pix', 'Pix', '5% de desconto, aprovação na hora'], ['cartao', 'Cartão de crédito', 'em até 3x sem juros'], ['boleto', 'Boleto', 'vence em 2 dias úteis']].map(([v, l, h]) => `<label class="opt"><input type="radio" name="pag" value="${v}" ${data.pag === v ? 'checked' : ''}><span>${l}<small>${h}</small></span></label>`).join('')}
          <p class="demo">Esta é uma loja de demonstração: nenhum dado de pagamento é pedido e nada é cobrado.</p></fieldset>`;
      if (step === 3) main = `<div class="fs"><div class="demo"><b>Entrega para</b><br>${esc(data.nome)}<br>${data.metodo === 'retirada' ? 'Retirada na loja: ' + cfg.pickup : `${esc(data.end)}, ${esc(data.num)}${data.comp ? ' · ' + esc(data.comp) : ''} · CEP ${esc(cep)}`}</div>
          <div class="demo"><b>Pagamento</b><br>${{ pix: 'Pix com 5% de desconto', cartao: 'Cartão de crédito', boleto: 'Boleto' }[data.pag]}</div>
          ${(cfg.extras || []).filter(e => extras[e.id]).map(e => `<div class="demo"><b>${e.label}</b>${e.note && extras[e.id + '-msg'] ? `<br>Mensagem: “${esc(extras[e.id + '-msg'])}”` : ''}</div>`).join('')}</div>`;
      $('#co').innerHTML = `<div class="co-in"><button type="button" class="sh-x" data-close aria-label="Fechar">×</button><h2 id="co-t">Finalizar compra</h2>
        <ol class="co-steps">${STEPS.map((s, i) => `<li class="${i <= step ? 'on' : ''}" ${i === step ? 'aria-current="step"' : ''}>${i + 1}. ${s}</li>`).join('')}</ol>
        <form id="co-f" novalidate><div class="co-grid"><div>${main}</div>${side()}</div>
        <div class="co-nav">${step ? '<button type="button" class="sh-btn alt" id="co-prev">Voltar</button>' : '<span></span>'}<button type="submit" class="sh-btn">${step === 3 ? `Confirmar pedido · ${brl(final())}` : 'Continuar'}</button></div></form></div>`;
      const first = $('#co-f input'); if (first) first.focus();
    }
    function err(id, m) { const i = $('#co-' + id), p = $('#co-' + id + '-m'); if (p) p.textContent = m; if (i) i.setAttribute('aria-invalid', !!m); return !m; }
    function grab() { ['nome', 'email', 'tel', 'end', 'num', 'comp'].forEach(k => { const i = $('#co-' + k); if (i) data[k] = i.value.trim(); }); const c = $('#co-cep'); if (c) { cep = c.value; save(); } }
    function valid() {
      let ok = true;
      if (step === 0) {
        ok = err('nome', data.nome.split(/\s+/).length < 2 ? 'Escreva nome e sobrenome.' : '') && ok;
        ok = err('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) ? '' : 'Confira o e-mail.') && ok;
        ok = err('tel', data.tel.replace(/\D/g, '').length < 10 ? 'Digite o celular com DDD.' : '') && ok;
      }
      if (step === 1 && data.metodo !== 'retirada') {
        ok = err('cep', cep.replace(/\D/g, '').length !== 8 ? 'Digite os 8 números do CEP.' : '') && ok;
        ok = err('end', data.end.length < 3 ? 'Escreva a rua.' : '') && ok;
        ok = err('num', !data.num ? 'Escreva o número ou S/N.' : '') && ok;
      }
      if (!ok) { const b = $('#co [aria-invalid=true]'); if (b) b.focus(); }
      return ok;
    }
    $('#co').addEventListener('input', e => { if (e.target.id === 'co-cep') maskCep(e); });
    $('#co').addEventListener('change', e => {
      if (e.target.name === 'met') { grab(); data.metodo = e.target.value; renderCo(); $(`#co [name=met][value=${data.metodo}]`).focus(); }
      if (e.target.name === 'pag') { data.pag = e.target.value; renderCo(); $(`#co [name=pag][value=${data.pag}]`).focus(); }
      if (e.target.id === 'co-cep' && e.target.value.replace(/\D/g, '').length === 8) { grab(); renderCo(); $('#co-cep').focus(); }
    });
    $('#co').addEventListener('click', e => {
      if (e.target === $('#co') || e.target.closest('[data-close]')) return $('#co').close();
      if (e.target.id === 'co-prev') { grab(); step--; renderCo(); }
      if (e.target.id === 'co-new') { $('#co').close(); }
    });
    $('#co').addEventListener('submit', e => {
      e.preventDefault(); grab(); if (!valid()) return;
      if (step < 3) { step++; renderCo(); return; }
      const n = 'PED-' + String(Date.now()).slice(-6), first = data.nome.split(' ')[0], tot = final();
      cart = []; coupon = ''; extras = {}; save(); badge(); grid();
      $('#co').innerHTML = `<div class="co-in co-done"><div class="ok" aria-hidden="true">✓</div><h2 id="co-t" tabindex="-1">Pedido ${n} recebido, ${esc(first)}!</h2>
        <p style="margin:.7rem auto 0;max-width:46ch">Total de ${brl(tot)}. Em uma loja de verdade você receberia agora a confirmação por e-mail${data.pag === 'pix' ? ' e o código Pix' : ''}. Aqui é só uma demonstração: nada foi cobrado.</p>
        <p style="margin-top:1.3rem"><button type="button" class="sh-btn" id="co-new">Continuar comprando</button></p></div>`;
      $('#co-t').focus();
    });

    grid(); badge();
    return { open: openP, add, openCart };
  } };
})();
