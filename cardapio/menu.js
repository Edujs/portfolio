/* Motor comum dos cardápios digitais: abas por categoria, busca, item com opções, pedido da mesa,
   acompanhamento, conta dividida, mensagem para WhatsApp e QR code por mesa. Tudo simulado no navegador. */
(function () {
  const mem = {};
  const store = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TAGS = { veg: 'Vegetariano', vegano: 'Vegano', sg: 'Sem glúten', picante: 'Picante', zero: 'Sem álcool' };

  window.Menu = { init(c) {
    const byId = Object.fromEntries(c.items.map(i => [i.id, i])), K = c.key, svc = c.service ?? 10;
    const qm = +new URLSearchParams(location.search).get('mesa');
    let mesa = qm >= 1 && qm <= c.tables ? qm : store.get(K + '-mesa', null);
    let cart = store.get(K + '-cart', []), sent = store.get(K + '-sent', []), q = '';
    const save = () => { store.set(K + '-cart', cart); store.set(K + '-sent', sent); store.set(K + '-mesa', mesa); };
    const art = (i, big) => `<div class="art ${i.art}${big ? ' big' : ''}" style="--a:${i.c[0]};--b:${i.c[1]};--c:${i.c[2] || i.c[0]}" aria-hidden="true"></div>`;
    const tags = i => (i.tags || []).length ? `<span class="tags">${i.tags.map(t => `<span class="tag">${TAGS[t]}</span>`).join('')}</span>` : '';
    const mesaOpts = sel => Array.from({ length: c.tables }, (_, k) => `<option value="${k + 1}" ${sel === k + 1 ? 'selected' : ''}>Mesa ${k + 1}</option>`).join('');
    const qrBlock = s => `<h2>QR code da mesa</h2><p>Cole na mesa: o cliente aponta a câmera e o cardápio abre com a mesa certa.</p>
      <div class="qr" id="qr${s}"></div><div class="row"><label for="qrm${s}" style="position:absolute;left:-9999px">Mesa do QR code</label><select id="qrm${s}">${mesaOpts(mesa || 1)}</select><button type="button" data-print>Imprimir</button></div>`;

    document.getElementById('app').innerHTML = `<div class="layout"><div class="menu">
      <header class="m-head">${c.logo || ''}<h1>${c.name}</h1><p>${c.tagline}</p>
        <div class="m-row"><span class="chip" style="cursor:default"><span class="open-dot" aria-hidden="true"></span>${c.hours}</span>
        <button type="button" class="chip solid" id="mesaBtn"></button><button type="button" class="chip" id="garcom">Chamar garçom</button></div></header>
      <div class="m-search"><label for="q" style="position:absolute;left:-9999px">Buscar no cardápio</label><input id="q" type="search" placeholder="Buscar no cardápio"></div>
      <nav class="tabs" id="tabs" aria-label="Categorias">${c.cats.map(([id, l], k) => `<button type="button" data-go="${id}" aria-current="${k === 0}">${l}</button>`).join('')}</nav>
      <div id="list"></div>
      <div class="qr-card qr-mobile">${qrBlock('m')}</div>
      <p class="foot">${c.foot}</p>
      <div class="bar" id="bar" hidden><button type="button" id="barBtn"></button></div>
    </div><aside class="qr-card side" aria-label="QR code da mesa">${qrBlock('s')}</aside></div>
    <dialog class="sheet" id="itemS" aria-labelledby="it-t"></dialog><dialog class="sheet" id="orderS" aria-labelledby="or-t"></dialog>
    <div class="toast" id="toast" role="status"></div>`;

    let tt;
    const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600); };
    function mesaBtn() { $('#mesaBtn').textContent = mesa ? `Mesa ${mesa}` : 'Escolher mesa'; }

    // ---------- lista ----------
    function list() {
      const t = q.toLowerCase();
      const html = c.cats.map(([id, l]) => {
        const its = c.items.filter(i => i.cat === id && (!t || (i.name + ' ' + i.desc).toLowerCase().includes(t)));
        if (!its.length) return '';
        return `<section class="sec" id="s-${id}" aria-labelledby="h-${id}"><h2 id="h-${id}">${l}</h2>${its.map(i => `<button type="button" class="item" data-item="${i.id}"><span>${i.badge ? `<span class="badge">${i.badge}</span><br>` : ''}<h3>${i.name}${tags(i)}</h3><p>${i.desc}</p><span class="pr">${i.opts && i.opts.some(o => o.choices.some(x => x.d) && o.req) ? 'a partir de ' : ''}${brl(i.price)}${i.old ? `<s>${brl(i.old)}</s>` : ''}</span></span>${art(i)}</button>`).join('')}</section>`;
      }).join('');
      $('#list').innerHTML = html || '<p class="empty">Nada com esse nome no cardápio.</p>';
      watch();
    }
    let io;
    function watch() {
      if (!('IntersectionObserver' in window)) return;
      if (io) io.disconnect();
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) current(e.target.id.slice(2)); }), { rootMargin: '-80px 0px -65% 0px' });
      document.querySelectorAll('.sec').forEach(s => io.observe(s));
    }
    function current(id) { document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.go === id; b.setAttribute('aria-current', on); if (on && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); }
    $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; const s = $('#s-' + b.dataset.go); current(b.dataset.go); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('#q').addEventListener('input', e => { q = e.target.value.trim(); list(); });
    $('#list').addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) openItem(b.dataset.item); });

    // ---------- item ----------
    let it, qty;
    function openItem(id) {
      it = byId[id]; qty = 1;
      $('#itemS').innerHTML = `<div class="sh-in"><button type="button" class="x" data-close aria-label="Fechar">×</button><div class="sh-body">${art(it, true)}<h2 id="it-t">${it.name}</h2>${tags(it) ? `<p style="margin:.3rem 0">${tags(it)}</p>` : ''}<p style="color:var(--muted);margin-top:.3rem">${it.desc}</p>
        ${(it.opts || []).map((o, k) => `<fieldset class="grp" data-g="${k}"><legend>${o.label} ${o.req ? '<span class="req">obrigatório</span>' : `<small>${o.type === 'many' ? `até ${o.max || o.choices.length}` : 'opcional'}</small>`}</legend>
          ${o.choices.map((x, j) => `<label class="ch"><span>${x.n}</span>${x.d ? `<small>+ ${brl(x.d)}</small>` : ''}<input type="${o.type === 'many' ? 'checkbox' : 'radio'}" name="g${k}" value="${j}"></label>`).join('')}<p class="err" id="err${k}" role="alert"></p></fieldset>`).join('')}
        <label class="grp" style="display:block"><span style="font-weight:800">Alguma observação?</span><textarea class="obs" id="obs" maxlength="140" placeholder="${c.obsHint || 'Ex.: sem cebola'}"></textarea></label></div>
        <div class="sh-foot"><div class="qtyrow"><div class="qty" role="group" aria-label="Quantidade"><button type="button" data-q="-1" aria-label="Diminuir">−</button><output id="iq">1</output><button type="button" data-q="1" aria-label="Aumentar">+</button></div><button type="button" class="btn wide" id="addIt"></button></div></div></div>`;
      price(); $('#itemS').showModal();
    }
    function chosen() { return (it.opts || []).map((o, k) => [...document.querySelectorAll(`#itemS [name=g${k}]:checked`)].map(i => o.choices[+i.value])); }
    function unitOf() { return it.price + chosen().flat().reduce((s, x) => s + (x.d || 0), 0); }
    function price() { $('#iq').textContent = qty; $('#addIt').textContent = `Adicionar · ${brl(unitOf() * qty)}`; }
    $('#itemS').addEventListener('change', e => {
      const g = e.target.closest('[data-g]');
      if (g) { const o = it.opts[+g.dataset.g]; if (o.type === 'many' && o.max) { const ch = g.querySelectorAll('input:checked'); if (ch.length > o.max) { e.target.checked = false; $('#err' + g.dataset.g).textContent = `Escolha até ${o.max}.`; } else $('#err' + g.dataset.g).textContent = ''; } else $('#err' + g.dataset.g).textContent = ''; }
      price();
    });
    $('#itemS').addEventListener('click', e => {
      if (e.target === $('#itemS') || e.target.closest('[data-close]')) return $('#itemS').close();
      const b = e.target.closest('[data-q]'); if (b) { qty = Math.min(20, Math.max(1, qty + +b.dataset.q)); price(); }
      if (e.target.id === 'addIt') {
        const ch = chosen(); let bad = -1;
        (it.opts || []).forEach((o, k) => { if (o.req && !ch[k].length) { $('#err' + k).textContent = 'Escolha uma opção.'; if (bad < 0) bad = k; } });
        if (bad >= 0) { const f = $(`#itemS [name=g${bad}]`); if (f) f.focus(); return; }
        const opts = ch.flat().map(x => x.n), obs = $('#obs').value.trim(), unit = unitOf();
        const same = cart.find(l => l.id === it.id && l.opts.join() === opts.join() && l.obs === obs);
        if (same) same.qty = Math.min(20, same.qty + qty); else cart.push({ id: it.id, opts, obs, unit, qty });
        save(); bar(); $('#itemS').close(); toast(`${qty}× ${it.name} no pedido`);
      }
    });

    // ---------- pedido ----------
    const sub = l => l.reduce((s, x) => s + x.unit * x.qty, 0);
    function bar() {
      const n = cart.reduce((s, x) => s + x.qty, 0);
      $('#bar').hidden = !n && !sent.length;
      $('#barBtn').innerHTML = n ? `<span>Ver pedido <b>${n}</b></span><span>${brl(sub(cart))}</span>` : `<span>Acompanhar pedido e conta</span><span>${brl(sub(sent.flatMap(o => o.lines)))}</span>`;
    }
    let view = 'cart', svcOn = svc > 0, people = 1;
    const lineTxt = l => `${l.qty}× ${byId[l.id].name}${l.opts.length ? ` (${l.opts.join(', ')})` : ''}`;
    function waText() {
      const s = sub(cart), sv = svcOn && mesa ? s * svc / 100 : 0;
      return [`*Pedido · ${c.name}*`, mesa ? `Mesa ${mesa}` : 'Para retirar no balcão', '',
        ...cart.map(l => `${lineTxt(l)} · ${brl(l.unit * l.qty)}${l.obs ? `\n   obs.: ${l.obs}` : ''}`), '',
        `Subtotal: ${brl(s)}`, ...(sv ? [`Serviço (${svc}%): ${brl(sv)}`] : []), `*Total: ${brl(s + sv)}*`].join('\n');
    }
    function order() {
      let body, foot = '';
      if (view === 'cart') {
        if (!cart.length) { view = sent.length ? 'track' : 'cart'; if (view === 'track') return order(); }
        const s = sub(cart), sv = svcOn ? s * svc / 100 : 0;
        body = cart.length ? `${cart.map((l, k) => `<div class="line"><div><b>${lineTxt(l)}</b>${l.obs ? `<small>Obs.: ${esc(l.obs)}</small>` : ''}<small>${brl(l.unit)} cada</small>
            <button type="button" class="rm" data-rm="${k}">Remover</button></div><div class="qty" role="group" aria-label="Quantidade de ${esc(byId[l.id].name)}"><button type="button" data-l="${k}" data-d="-1" aria-label="Diminuir">−</button><output>${l.qty}</output><button type="button" data-l="${k}" data-d="1" aria-label="Aumentar">+</button></div></div>`).join('')}
          <div class="mesa-sel" style="margin-top:1rem"><label for="oMesa" style="font-weight:800">Mesa</label><select id="oMesa"><option value="">Escolha</option>${mesaOpts(mesa)}</select><span class="err" id="mesaErr" role="alert" style="color:#D93025;font-size:.85rem"></span></div>
          ${svc ? `<label class="ck" style="margin-top:.9rem"><input type="checkbox" id="svc" ${svcOn ? 'checked' : ''}> Incluir serviço de ${svc}% para a equipe</label>` : ''}` : '<p class="empty">Seu pedido está vazio.</p>';
        if (cart.length) foot = `<div class="sum"><div><span>Subtotal</span><span>${brl(s)}</span></div>${sv ? `<div><span>Serviço (${svc}%)</span><span>${brl(sv)}</span></div>` : ''}<div class="tot"><span>Total</span><span>${brl(s + sv)}</span></div></div>
          <button type="button" class="btn" id="toKitchen">Enviar para a cozinha</button><button type="button" class="btn alt" id="toWa">Enviar pelo WhatsApp</button>`;
      }
      if (view === 'wa') {
        body = `<p style="margin-bottom:.7rem">Em um restaurante de verdade, este botão abriria a conversa com a casa no WhatsApp com a mensagem abaixo pronta.</p><label for="waT" style="position:absolute;left:-9999px">Mensagem do pedido</label><textarea class="wa" id="waT" readonly>${esc(waText())}</textarea>`;
        foot = `<button type="button" class="btn" id="copyWa">Copiar mensagem</button><button type="button" class="btn alt" data-view="cart">Voltar ao pedido</button>`;
      }
      if (view === 'track') {
        const last = sent[sent.length - 1], st = last ? last.stage : 0;
        body = last ? `<p><b>Pedido ${last.n}</b> · mesa ${last.mesa}</p><ol class="track">${['Recebido', 'Na cozinha', 'Saindo para a mesa'].map((s, k) => `<li class="${k <= st ? 'on' : ''}"><i aria-hidden="true">${k < st ? '✓' : k + 1}</i>${s}</li>`).join('')}</ol>
          <p class="note">${st >= 2 ? 'Seu pedido está a caminho da mesa. Bom apetite!' : 'A cozinha recebeu. Você pode continuar pedindo enquanto espera.'}</p>
          <h3 style="margin-top:1.2rem">Já pedido nesta mesa</h3>${sent.flatMap(o => o.lines).map(l => `<div class="line"><span>${lineTxt(l)}</span><span>${brl(l.unit * l.qty)}</span></div>`).join('')}` : '<p class="empty">Nenhum pedido enviado ainda.</p>';
        foot = `<button type="button" class="btn" data-view="bill">Pedir a conta</button><button type="button" class="btn alt" data-close>Continuar pedindo</button>`;
      }
      if (view === 'bill') {
        const s = sub(sent.flatMap(o => o.lines)), sv = svcOn ? s * svc / 100 : 0, t = s + sv;
        body = `<div class="sum" style="display:grid;gap:.35rem"><div><span>Consumo</span><span>${brl(s)}</span></div>${svc ? `<div><span>Serviço (${svc}%)</span><span>${svcOn ? brl(sv) : 'não incluído'}</span></div>` : ''}<div class="tot"><span>Total da mesa</span><span>${brl(t)}</span></div></div>
          <div style="margin-top:1.2rem;display:flex;align-items:center;gap:.8rem;flex-wrap:wrap"><span style="font-weight:800" id="pp-l">Dividir entre</span><div class="qty" role="group" aria-labelledby="pp-l"><button type="button" data-p="-1" aria-label="Menos pessoas">−</button><output id="ppl">${people}</output><button type="button" data-p="1" aria-label="Mais pessoas">+</button></div><span>${people === 1 ? 'pessoa' : 'pessoas'}</span></div>
          <p class="note" style="margin-top:1rem;font-size:1.05rem;color:var(--ink)"><b>${brl(t / people)}</b> para cada um</p>`;
        foot = `<button type="button" class="btn" id="askBill">Chamar para pagar</button><button type="button" class="btn alt" data-view="track">Voltar</button>`;
      }
      const titles = { cart: 'Seu pedido', wa: 'Mensagem para o WhatsApp', track: 'Acompanhar pedido', bill: 'Conta da mesa' };
      $('#orderS').innerHTML = `<div class="sh-in"><button type="button" class="x" data-close aria-label="Fechar">×</button><div class="sh-body"><h2 id="or-t">${titles[view]}</h2><div style="margin-top:.8rem">${body}</div></div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}</div>`;
    }
    $('#barBtn').addEventListener('click', () => { view = cart.length ? 'cart' : 'track'; order(); $('#orderS').showModal(); });
    $('#orderS').addEventListener('change', e => {
      if (e.target.id === 'svc') { svcOn = e.target.checked; order(); $('#svc').focus(); }
      if (e.target.id === 'oMesa') { mesa = +e.target.value || null; save(); mesaBtn(); qrs(); }
    });
    $('#orderS').addEventListener('click', e => {
      if (e.target === $('#orderS') || e.target.closest('[data-close]')) return $('#orderS').close();
      const v = e.target.closest('[data-view]'); if (v) { view = v.dataset.view; order(); return; }
      const d = e.target.closest('[data-d]'); if (d) { const l = cart[+d.dataset.l]; l.qty += +d.dataset.d; if (l.qty < 1) cart.splice(+d.dataset.l, 1); save(); bar(); order(); }
      const r = e.target.closest('[data-rm]'); if (r) { cart.splice(+r.dataset.rm, 1); save(); bar(); order(); }
      const p = e.target.closest('[data-p]'); if (p) { people = Math.min(20, Math.max(1, people + +p.dataset.p)); order(); }
      if (e.target.id === 'toWa') { view = 'wa'; order(); }
      if (e.target.id === 'copyWa') {
        const t = $('#waT'); const done = () => toast('Mensagem copiada');
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(done, () => { t.select(); document.execCommand && document.execCommand('copy'); done(); });
        else { t.select(); if (document.execCommand) document.execCommand('copy'); done(); }
      }
      if (e.target.id === 'toKitchen') {
        if (!mesa) { $('#mesaErr').textContent = 'Escolha a mesa para a cozinha saber onde entregar.'; $('#oMesa').focus(); return; }
        const o = { n: '#' + String(sent.length + 1).padStart(2, '0') + String(mesa).padStart(2, '0'), mesa, lines: cart, stage: 0 };
        sent.push(o); cart = []; save(); bar(); view = 'track'; order();
        [1, 2].forEach(st => setTimeout(() => { o.stage = st; save(); if ($('#orderS').open && view === 'track') order(); }, st * 4000));
      }
      if (e.target.id === 'askBill') { toast(`Pedimos a conta da mesa ${mesa || ''}. Um garçom já vai até você.`.replace('  ', ' ')); $('#orderS').close(); }
    });

    // ---------- mesa, garçom e QR ----------
    $('#mesaBtn').addEventListener('click', () => {
      view = 'cart';
      $('#orderS').innerHTML = `<div class="sh-in"><button type="button" class="x" data-close aria-label="Fechar">×</button><div class="sh-body"><h2 id="or-t">Em qual mesa você está?</h2><p style="color:var(--muted);margin:.4rem 0 1rem">O número fica na plaquinha com o QR code.</p>
        <div class="mesa-sel"><label for="oMesa" style="font-weight:800">Mesa</label><select id="oMesa"><option value="">Escolha</option>${mesaOpts(mesa)}</select></div></div><div class="sh-foot"><button type="button" class="btn" data-close>Pronto</button></div></div>`;
      $('#orderS').showModal();
    });
    $('#garcom').addEventListener('click', () => { if (!mesa) { $('#mesaBtn').click(); return; } toast(`Garçom a caminho da mesa ${mesa}.`); });
    function qrs() {
      ['m', 's'].forEach(s => {
        const sel = $('#qrm' + s), n = +sel.value, u = new URL(location.href); u.search = '?mesa=' + n; u.hash = '';
        try { $('#qr' + s).innerHTML = window.QR ? QR.svg(u.href, { label: `QR code do cardápio da mesa ${n}` }) : ''; } catch (e) { $('#qr' + s).textContent = u.href; }
      });
    }
    document.querySelectorAll('[id^=qrm]').forEach(sel => sel.addEventListener('change', e => { document.querySelectorAll('[id^=qrm]').forEach(x => x.value = e.target.value); qrs(); }));
    document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));

    mesaBtn(); list(); bar(); qrs();
  } };
})();
