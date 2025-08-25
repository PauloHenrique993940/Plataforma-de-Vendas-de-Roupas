const PRODUCTS = [
    {
        id: 't1', name: 'Camiseta Neon Core', price: 89.9, category: 'masculino', style: 'casual', colors: ['#14b8a6', '#a78bfa', '#f59e0b'], sizes: ['PP', 'P', 'M', 'G', 'GG'], desc: 'Tecido 100% algodão sustentável. Lavagem a frio. Modelagem unissex.',
        image: genImg('#14b8a6'), image2: genImg('#a78bfa')
    },
    {
        id: 't2', name: 'Regata Sport Air', price: 69.9, category: 'feminino', style: 'esportivo', colors: ['#ef4444', '#22d3ee'], sizes: ['P', 'M', 'G'], desc: 'Dry-fit respirável, secagem rápida. Ideal para treinos.',
        image: genImg('#ef4444'), image2: genImg('#22d3ee')
    },
    {
        id: 'j1', name: 'Jaqueta Urban Wind', price: 249.9, category: 'masculino', style: 'casual', colors: ['#334155', '#7c5cff'], sizes: ['M', 'G', 'GG'], desc: 'Corta-vento com forro leve. Não usar alvejante.',
        image: genImg('#334155'), image2: genImg('#7c5cff')
    },
    {
        id: 'd1', name: 'Vestido Soft Office', price: 199.9, category: 'feminino', style: 'social', colors: ['#22d3ee', '#a78bfa'], sizes: ['P', 'M', 'G'], desc: 'Tecido plano com elastano. Passar a baixa temperatura.',
        image: genImg('#22d3ee'), image2: genImg('#a78bfa')
    },
    {
        id: 'k1', name: 'Moletom Kids Galaxy', price: 119.9, category: 'infantil', style: 'casual', colors: ['#7c5cff', '#22d3ee'], sizes: ['PP', 'P', 'M'], desc: 'Flanelado macio, estampa galáctica. Lavar do avesso.',
        image: genImg('#7c5cff'), image2: genImg('#22d3ee')
    },
    {
        id: 'a1', name: 'Boné Snap Neon', price: 59.9, category: 'acessorios', style: 'casual', colors: ['#0ea5e9', '#f59e0b'], sizes: ['U'], desc: 'Ajustável, aba curva. Limpeza com pano úmido.',
        image: genImg('#0ea5e9'), image2: genImg('#f59e0b')
    },
];

// gera uma imagem SVG base64 com a cor principal
function genImg(hex) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'>\
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${hex}'/><stop offset='1' stop-color='#0b1220'/></linearGradient></defs>\
      <rect width='600' height='600' rx='36' fill='#0e1528'/>\
      <circle cx='300' cy='260' r='160' fill='url(#g)'/>\
      <rect x='260' y='430' width='80' height='20' rx='10' fill='#1f2a44'/>\
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
}

// Estado
const state = {
    cat: 'todos', text: '', min: 0, max: 999, sizes: new Set(), colors: new Set(), style: null,
    cart: JSON.parse(localStorage.getItem('cart') || '[]'),
    lastViewed: null,
};

// ------------------------------
// Inicialização UI
// ------------------------------
const catalogEl = document.getElementById('catalog');
const resultCountEl = document.getElementById('resultCount');
const suggestionsEl = document.getElementById('suggestions');
const searchEl = document.getElementById('search');

// categorias
document.querySelectorAll('nav .chip').forEach(btn => btn.addEventListener('click', e => {
    document.querySelectorAll('nav .chip').forEach(c => c.classList.remove('active'));
    e.currentTarget.classList.add('active');
    state.cat = e.currentTarget.dataset.cat;
    render();
}));

// filtros de tamanho
const allSizes = [...new Set(PRODUCTS.flatMap(p => p.sizes))];
const sizeFilters = document.getElementById('sizeFilters');
sizeFilters.innerHTML = allSizes.map(s => `<button class="chip" data-size="${s}">${s}</button>`).join('');
sizeFilters.addEventListener('click', e => {
    const btn = e.target.closest('button[data-size]'); if (!btn) return;
    const s = btn.dataset.size;
    if (state.sizes.has(s)) { state.sizes.delete(s); btn.classList.remove('active'); }
    else { state.sizes.add(s); btn.classList.add('active'); }
    render();
});

// filtros de cor
const allColors = [...new Set(PRODUCTS.flatMap(p => p.colors))];
const colorFilters = document.getElementById('colorFilters');
colorFilters.innerHTML = allColors.map(c => `<button class="swatch" title="${c}" data-color="${c}" style="background:${c}"></button>`).join('');
colorFilters.addEventListener('click', e => {
    const el = e.target.closest('.swatch'); if (!el) return;
    const c = el.dataset.color;
    if (state.colors.has(c)) { state.colors.delete(c); el.classList.remove('active'); }
    else { state.colors.add(c); el.classList.add('active'); }
    render();
});

// estilo
document.querySelectorAll('[data-style]').forEach(btn => btn.addEventListener('click', e => {
    document.querySelectorAll('[data-style]').forEach(x => x.classList.remove('active'));
    if (state.style === e.currentTarget.dataset.style) { state.style = null; } else { state.style = e.currentTarget.dataset.style; e.currentTarget.classList.add('active'); }
    render();
}));

// preço
document.getElementById('applyPrice').addEventListener('click', () => {
    const min = parseFloat(document.getElementById('minPrice').value) || 0;
    const max = parseFloat(document.getElementById('maxPrice').value) || 999;
    state.min = min; state.max = max; render();
});
document.getElementById('clearFilters').addEventListener('click', () => {
    state.text = ''; searchEl.value = ''; state.min = 0; state.max = 999; state.sizes.clear(); state.colors.clear(); state.style = null; state.cat = 'todos';
    document.querySelectorAll('.chip.active').forEach(c => c.classList.remove('active'));
    document.querySelector("nav .chip[data-cat='todos']").classList.add('active');
    document.querySelectorAll('.swatch.active').forEach(s => s.classList.remove('active'));
    document.getElementById('minPrice').value = 0; document.getElementById('maxPrice').value = 999;
    render();
});

// busca + sugestões
searchEl.addEventListener('input', () => {
    const q = searchEl.value.trim().toLowerCase();
    state.text = q; render(false); // não fecha sugestões
    const terms = [...new Set(PRODUCTS.map(p => p.name).filter(n => n.toLowerCase().includes(q)))].slice(0, 6);
    suggestionsEl.innerHTML = terms.map(t => `<button role="option">${t}</button>`).join('');
    suggestionsEl.style.display = q && terms.length ? 'block' : 'none';
});
suggestionsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    searchEl.value = b.textContent; state.text = b.textContent.toLowerCase(); suggestionsEl.style.display = 'none'; render();
});
document.addEventListener('click', e => { if (!suggestionsEl.contains(e.target) && e.target !== searchEl) suggestionsEl.style.display = 'none'; });

// render catálogo
function render(updateSuggestions = true) {
    let list = PRODUCTS.slice();
    if (state.cat !== 'todos') list = list.filter(p => p.category === state.cat);
    if (state.text) list = list.filter(p => p.name.toLowerCase().includes(state.text));
    list = list.filter(p => p.price >= state.min && p.price <= state.max);
    if (state.sizes.size) list = list.filter(p => p.sizes.some(s => state.sizes.has(s)));
    if (state.colors.size) list = list.filter(p => p.colors.some(c => state.colors.has(c)));
    if (state.style) list = list.filter(p => p.style === state.style);

    resultCountEl.textContent = `${list.length} produto(s) encontrado(s)`;

    catalogEl.innerHTML = list.map(p => cardHTML(p)).join('');
    if (updateSuggestions) suggestionsEl.style.display = 'none';
}

function cardHTML(p) {
    const sizes = p.sizes.map(s => `<button data-size="${s}">${s}</button>`).join('');
    const metas = `<span class='chip'>${capitalize(p.category)}</span><span class='chip'>${capitalize(p.style)}</span>`;
    return `<article class='card' tabindex='0' aria-label='${p.name}'>
      <div class='media' aria-hidden='true'>
        <img src='${p.image}' alt='' />
        <span class='zoom'>zoom/360°</span>
      </div>
      <h4>${p.name}</h4>
      <p class='price'>R$ ${p.price.toFixed(2).replace('.', ',')}</p>
      <div class='meta'>${metas}</div>
      <div class='sizes' aria-label='Selecionar tamanho'>${sizes}</div>
      <div class='actions'>
        <button class='btn' data-action='view' data-id='${p.id}'>Ver detalhes</button>
      </div>
    </article>`;
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// abrir modal do produto
document.addEventListener('click', e => {
    const view = e.target.closest('[data-action="view"]');
    if (view) { openProduct(view.dataset.id); }
});

const modal = document.getElementById('productModal');
const modalTitle = document.getElementById('modalTitle');
const modalName = document.getElementById('modalName');
const modalDesc = document.getElementById('modalDesc');
const modalPrice = document.getElementById('modalPrice');
const modalSizes = document.getElementById('modalSizes');
const modalColors = document.getElementById('modalColors');
const zoomable = document.getElementById('zoomable');
const rotator = document.getElementById('rotator');
const rotSvg = document.getElementById('rotSvg');
const rotGroup = document.getElementById('rotGroup');
let currentProduct = null; let selectedSize = null; let selectedColor = null;

function openProduct(id) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return;
    currentProduct = p; state.lastViewed = p.id; localStorage.setItem('lastViewed', p.id);
    modalTitle.textContent = p.name; modalName.textContent = p.name; modalDesc.textContent = p.desc; modalPrice.textContent = `R$ ${p.price.toFixed(2).replace('.', ',')}`;
    zoomable.style.backgroundImage = `url(${p.image})`;
    zoomable.hidden = false; rotator.hidden = true;
    modalSizes.innerHTML = p.sizes.map(s => `<button data-size='${s}'>${s}</button>`).join('');
    modalColors.innerHTML = p.colors.map(c => `<button class='swatch' data-color='${c}' style='background:${c}'></button>`).join('');
    selectedSize = null; selectedColor = null;

    // relacionados: mesma categoria (até 3)
    const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);
    document.getElementById('related').innerHTML = related.map(cardHTML).join('');

    modal.classList.add('open');
}

document.getElementById('closeModal').addEventListener('click', () => modal.classList.remove('open'));
document.getElementById('mode-photo').addEventListener('click', () => { zoomable.hidden = false; rotator.hidden = true; });
document.getElementById('mode-360').addEventListener('click', () => { zoomable.hidden = true; rotator.hidden = false; });

// selecionar tamanho/cor no modal
modalSizes.addEventListener('click', e => {
    const b = e.target.closest('button[data-size]'); if (!b) return;
    modalSizes.querySelectorAll('button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); selectedSize = b.dataset.size;
});
modalColors.addEventListener('click', e => {
    const b = e.target.closest('.swatch'); if (!b) return;
    modalColors.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); selectedColor = b.dataset.color;
    // troca imagem alternativa
    if (currentProduct) zoomable.style.backgroundImage = `url(${currentProduct.image2 || currentProduct.image})`;
});

// 360° drag
let dragging = false, startX = 0, angle = 0;
rotator.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; rotator.setPointerCapture(e.pointerId); });
rotator.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - startX; angle = (angle + dx * .3) % 360; startX = e.clientX; rotGroup.setAttribute('transform', `rotate(${angle},150,150)`); });
rotator.addEventListener('pointerup', () => dragging = false);

// adicionar ao carrinho
document.getElementById('modalAdd').addEventListener('click', () => {
    if (!currentProduct) return;
    if (!selectedSize) { alert('Escolha um tamanho.'); return; }
    const item = { id: currentProduct.id + ':' + (selectedColor || 'default') + ':' + selectedSize, name: currentProduct.name, price: currentProduct.price, size: selectedSize, color: selectedColor, image: currentProduct.image };
    addToCart(item);
    modal.classList.remove('open');
    openCart();
});

// ------------------------------
// Carrinho
// ------------------------------
const cartBtn = document.getElementById('cart-btn');
const cartDrawer = document.getElementById('cart');
const cartBadge = document.getElementById('cart-badge');
const cartItems = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const freteEl = document.getElementById('frete');
const totalEl = document.getElementById('total');
const freteInfo = document.getElementById('freteInfo');

cartBtn.addEventListener('click', openCart);
document.getElementById('close-cart').addEventListener('click', closeCart);

function openCart() { cartDrawer.classList.add('open'); cartDrawer.setAttribute('aria-hidden', 'false'); renderCart(); }
function closeCart() { cartDrawer.classList.remove('open'); cartDrawer.setAttribute('aria-hidden', 'true'); }

function addToCart(item) {
    const idx = state.cart.findIndex(i => i.id === item.id);
    if (idx > -1) state.cart[idx].qty++;
    else state.cart.push({ ...item, qty: 1 });
    persistCart();
}

function persistCart() { localStorage.setItem('cart', JSON.stringify(state.cart)); updateBadge(); renderCart(); }
function updateBadge() { const q = state.cart.reduce((a, b) => a + b.qty, 0); cartBadge.textContent = q; cartBadge.style.display = q ? 'inline-block' : 'none'; }

function renderCart() {
    cartItems.innerHTML = state.cart.map(i => `<div class='cart-item'>
      <div class='thumb'><img src='${i.image}' alt=''/></div>
      <div>
        <strong>${i.name}</strong>
        <div style='color:#bcd3ff; font-size:.9rem'>Tam: ${i.size}${i.color ? ` • Cor: ${i.color}` : ''}</div>
        <div class='qty'>
          <button data-qty='dec' data-id='${i.id}'>−</button><span>${i.qty}</span><button data-qty='inc' data-id='${i.id}'>+</button>
        </div>
      </div>
      <div><strong>R$ ${(i.price * i.qty).toFixed(2).replace('.', ',')}</strong><br><button data-remove='${i.id}' class='btn secondary' style='margin-top:.3rem'>Remover</button></div>
    </div>`).join('');

    const subtotal = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
    subtotalEl.textContent = money(subtotal);
    const frete = parseFloat(freteEl.dataset.value || '0') || 0;
    totalEl.textContent = money(subtotal + frete);
}

cartItems.addEventListener('click', e => {
    const inc = e.target.closest('[data-qty="inc"]');
    const dec = e.target.closest('[data-qty="dec"]');
    const rem = e.target.closest('[data-remove]');
    if (inc) { const it = state.cart.find(i => i.id === inc.dataset.id); it.qty++; persistCart(); }
    if (dec) { const it = state.cart.find(i => i.id === dec.dataset.id); it.qty = Math.max(1, it.qty - 1); persistCart(); }
    if (rem) { state.cart = state.cart.filter(i => i.id !== rem.dataset.remove); persistCart(); }
});

// cálculo mock de frete (baseado em prefixo do CEP)
document.getElementById('calcFrete').addEventListener('click', () => {
    const cep = (document.getElementById('cep').value || '').replace(/\D/g, '');
    if (cep.length < 8) { alert('Informe um CEP válido.'); return; }
    const region = parseInt(cep.slice(0, 1));
    const price = region <= 3 ? 19.9 : region <= 6 ? 24.9 : 29.9;
    const eta = region <= 3 ? '2–4 dias' : region <= 6 ? '4–7 dias' : '7–10 dias';
    freteInfo.innerHTML = `<div>Entrega estimada: <strong>${eta}</strong></div>`;
    freteEl.textContent = money(price); freteEl.dataset.value = String(price);
    renderCart();
});

// checkout
document.getElementById('checkout').addEventListener('click', () => {
    const sheet = document.getElementById('checkoutSheet');
    document.getElementById('cartResume').innerHTML = state.cart.map(i => `<div style='display:flex; justify-content:space-between; margin:.25rem 0'><span>${i.qty}× ${i.name} (${i.size})</span><strong>${money(i.price * i.qty)}</strong></div>`).join('') +
        `<hr style='border-color:#1c2740'><div style='display:flex; justify-content:space-between'><span>Total</span><strong>${totalEl.textContent}</strong></div>`;
    sheet.classList.add('open');
});
document.getElementById('fecharCheckout').addEventListener('click', () => document.getElementById('checkoutSheet').classList.remove('open'));
document.getElementById('finalizar').addEventListener('click', () => {
    const metodo = document.getElementById('pagamento').value;
    const desconto = metodo === 'pix' ? .10 : 0;
    const subtotal = state.cart.reduce((a, b) => a + b.price * b.qty, 0);
    const freteV = parseFloat(document.getElementById('frete').dataset.value || '0') || 0;
    const total = (subtotal + freteV) * (1 - desconto);
    alert(`Pedido confirmado!\nPagamento: ${metodo.toUpperCase()}${desconto ? ' (10% OFF)' : ''}\nTotal: ${money(total)}.\nEsta é uma simulação.`);
    state.cart = []; persistCart(); document.getElementById('checkoutSheet').classList.remove('open'); closeCart();
});

// Size guide
document.getElementById('open-size-guide').addEventListener('click', () => document.getElementById('sizeGuide').classList.add('open'));
document.getElementById('closeGuide').addEventListener('click', () => document.getElementById('sizeGuide').classList.remove('open'));

// acessibilidade: fechar modais com ESC
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open')); }
});

function money(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }

// START
updateBadge();
render();

// Sugestões baseadas no histórico (último visto)
const last = localStorage.getItem('lastViewed');
if (last) { const p = PRODUCTS.find(x => x.id === last); if (p) { /* poderia exibir uma faixa de recomendação aqui se necessário */ } }
