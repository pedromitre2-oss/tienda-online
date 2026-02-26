// ─── PRODUCTOS ───────────────────────────────────────────────
const P = [
    { id:'p1', nombre:'Auriculares Pro',    precio:50,  img:'img/airpods-pro.jpeg',       r:4.8, rv:234, stock:null },
    { id:'p2', nombre:'Smartwatch Samsung', precio:300, img:'img/smartwatch-samsung.jpeg', r:4.5, rv:98,  stock:5   },
    { id:'p3', nombre:'Mochila Travel',     precio:250, img:'img/mochila-travel.jpeg',     r:4.7, rv:187, stock:null },
    { id:'p4', nombre:'Cámara Retro',       precio:200, img:'img/camara-retro.jpg',        r:4.9, rv:312, stock:3   },
    { id:'p5', nombre:'Cable USB-C',        precio:10,  img:'img/cable-usb-c.jpg',         r:4.2, rv:560, stock:null },
    { id:'p6', nombre:'Laptop HP Pro',      precio:650, img:'img/laptop-hp.jpg',           r:4.6, rv:143, stock:null },
    { id:'p7', nombre:'Teclado Mecánico',   precio:120, img:'img/Teclado mecanico.jpg',    r:4.4, rv:89,  stock:8   },
    { id:'p8', nombre:'Altavoz Portátil',   precio:75,  img:'img/Altavoz portatil.jpg',    r:4.3, rv:201, stock:null },
];

// ─── ESTADO ──────────────────────────────────────────────────
let cart = {};
let qty  = {};

P.forEach(p => qty[p.id] = 1);

try { Object.assign(cart, JSON.parse(localStorage.getItem('cart') || '{}')); } catch(e) {}

let favs = new Set(JSON.parse(localStorage.getItem('favs') || '[]'));

// ─── RENDER GRID ─────────────────────────────────────────────
function render() {
    const q    = document.getElementById('q').value.toLowerCase();
    const list = P.filter(p => !q || p.nombre.toLowerCase().includes(q));
    const g    = document.getElementById('grid');

    if (!list.length) {
        g.innerHTML = '<div class="no-results">😕 nada por aquí...</div>';
        return;
    }

    g.innerHTML = list.map((p, i) => `
        <div class="card" style="animation-delay:${i * 0.05}s">
            <div class="card-img">
                <img src="${p.img}" alt="${p.nombre}" loading="lazy"
                     onerror="this.src='https://placehold.co/300x300/f5f5f5/ccc?text=${encodeURIComponent(p.nombre)}'">
                <button class="btn-fav" onclick="toggleFav('${p.id}')" id="fav-${p.id}">
                    ${favs.has(p.id) ? '❤️' : '🤍'}
                </button>
            </div>
            <div class="card-body">
                <div class="card-name">${p.nombre}</div>
                <div class="price">$${p.precio}</div>
                ${p.stock ? `<div class="card-stock">⚠️ solo ${p.stock} disponibles</div>` : ''}
                <div class="card-bottom">
                    <div class="qty">
                        <button onclick="chQty('${p.id}', -1)">−</button>
                        <span class="qty-n" id="qn-${p.id}">${qty[p.id] || 1}</span>
                        <button onclick="chQty('${p.id}', 1)">+</button>
                    </div>
                    <button class="btn-add" id="ba-${p.id}" onclick="addCart('${p.id}')">agregar</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ─── FAVORITOS ───────────────────────────────────────────────
function toggleFav(id) {
    if (favs.has(id)) {
        favs.delete(id);
    } else {
        favs.add(id);
        toast('❤️ guardado en favoritos');
    }
    localStorage.setItem('favs', JSON.stringify([...favs]));
    const b = document.getElementById('fav-' + id);
    if (b) b.textContent = favs.has(id) ? '❤️' : '🤍';
}

// ─── CANTIDAD ────────────────────────────────────────────────
function chQty(id, d) {
    qty[id] = Math.max(1, (qty[id] || 1) + d);
    const el = document.getElementById('qn-' + id);
    if (el) el.textContent = qty[id];
}

// ─── CARRITO ─────────────────────────────────────────────────
function addCart(id) {
    cart[id] = (cart[id] || 0) + (qty[id] || 1);
    const p = P.find(x => x.id === id);

    if (p.stock && cart[id] > p.stock) cart[id] = p.stock;

    const b = document.getElementById('ba-' + id);
    if (b) {
        b.textContent = '✓ listo!';
        b.classList.add('ok');
        b.disabled = true;
        setTimeout(() => {
            b.textContent = 'agregar';
            b.classList.remove('ok');
            b.disabled = false;
        }, 1200);
    }

    toast(`✓ ${p.nombre} agregado`);
    updateCart();
    save();
}

function removeCart(id) {
    if (cart[id] > 1) cart[id]--;
    else delete cart[id];
    updateCart();
    save();
}

function clearCart() {
    Object.keys(cart).forEach(k => delete cart[k]);
    updateCart();
    save();
    toast('carrito vacío');
}

function save() {
    try { localStorage.setItem('cart', JSON.stringify(cart)); } catch(e) {}
}

// ─── ACTUALIZAR UI CARRITO ───────────────────────────────────
function updateCart() {
    const count = Object.values(cart).reduce((a, b) => a + b, 0);
    const total = Object.entries(cart).reduce((s, [id, q]) => {
        const p = P.find(x => x.id === id);
        return s + (p ? p.precio * q : 0);
    }, 0);

    const cc = document.getElementById('cc');
    cc.textContent = count;
    cc.classList.toggle('on', count > 0);

    document.getElementById('btn-pay').disabled  = count === 0;
    document.getElementById('btn-pay2').disabled = count === 0;
    document.getElementById('dtotal').textContent = `$${total.toFixed(2)}`;

    const di = document.getElementById('ditems');

    if (!count) {
        di.innerHTML = '<div class="empty">tu carrito está vacío 🛒</div>';
        return;
    }

    di.innerHTML = Object.entries(cart).map(([id, q]) => {
        const p = P.find(x => x.id === id);
        return `
            <div class="ci">
                <img src="${p.img}" alt="${p.nombre}"
                     onerror="this.src='https://placehold.co/48x48/f5f5f5/ccc?text=img'">
                <div class="ci-info">
                    <h4>${p.nombre}</h4>
                    <p>$${(p.precio * q).toFixed(2)}</p>
                </div>
                <div class="ci-qty">
                    <button class="qb" onclick="removeCart('${id}')">−</button>
                    ${q}
                    <button class="qb" onclick="addCart('${id}')">+</button>
                </div>
            </div>`;
    }).join('');
}

// ─── DRAWER ──────────────────────────────────────────────────
function openCart() {
    document.getElementById('drawer').classList.toggle('on');
    document.getElementById('ov').classList.toggle('on');
}

// ─── PAGO ────────────────────────────────────────────────────
function pay() {
    const total = Object.entries(cart).reduce((s, [id, q]) => {
        const p = P.find(x => x.id === id);
        return s + (p ? p.precio * q : 0);
    }, 0);

    document.getElementById('mt').textContent = `$${total.toFixed(2)}`;
    document.getElementById('ml').innerHTML = Object.entries(cart).map(([id, q]) => {
        const p = P.find(x => x.id === id);
        return `<div class="ml-item">
            <span>${p.nombre} ×${q}</span>
            <span>$${(p.precio * q).toFixed(2)}</span>
        </div>`;
    }).join('');

    openCart();
    setTimeout(() => document.getElementById('modal').classList.add('on'), 320);
}

function closeModal() {
    document.getElementById('modal').classList.remove('on');
    Object.keys(cart).forEach(k => delete cart[k]);
    updateCart();
    save();
    toast('🎉 ¡gracias por tu compra!');
}

// ─── TOAST ───────────────────────────────────────────────────
let tt;
function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), 2200);
}

// ─── TECLADO ─────────────────────────────────────────────────
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        document.getElementById('drawer').classList.remove('on');
        document.getElementById('ov').classList.remove('on');
        document.getElementById('modal').classList.remove('on');
    }
});

// ─── INICIO ──────────────────────────────────────────────────
render();
updateCart();
