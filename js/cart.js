// cart.js

function abrirCarrito() {
    document.getElementById('cartMenu').classList.add('open');
    overlay.classList.add('active'); // Referencia global de app.js
}

function cerrarCarrito() {
    document.getElementById('cartMenu').classList.remove('open');
    overlay.classList.remove('active');
}

function agregarAlCarrito(idBook) {
    const libro = libros.find(l => l.id === idBook);
    const itemEnCarrito = carrito.find(i => i.id === idBook);

    if (itemEnCarrito) {
        itemEnCarrito.cantidad++;
    } else {
        carrito.push({ ...libro, cantidad: 1 });
    }

    actualizarCarritoUI();
    abrirCarrito();
}

function cambiarCantidad(idBook, delta) {
    const item = carrito.find(i => i.id === idBook);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        carrito = carrito.filter(i => i.id !== idBook);
    }
    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const container = document.getElementById('cartItemsContainer');
    const totalText = document.getElementById('cartTotalText');
    const badge = document.getElementById('cartBadge');

    if (carrito.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:var(--text-muted); margin-top: 20px;">Tu carrito está vacío.</p>`;
        totalText.innerText = "Gs. 0";
        badge.classList.remove('visible');
        return;
    }

    let total = 0;
    let cantidadTotal = 0;
    container.innerHTML = "";

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        cantidadTotal += item.cantidad;

        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" alt="Portada de ${item.titulo}" width="60" height="80">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.titulo}</div>
                    <div class="cart-item-price">${Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(subtotal)}</div>
                    <div class="cart-qty-controls">
                        <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)" aria-label="Disminuir cantidad">-</button>
                        <span style="font-weight: 700;">${item.cantidad}</span>
                        <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)" aria-label="Aumentar cantidad">+</button>
                    </div>
                </div>
            </div>
        `;
    });

    totalText.innerText = Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(total);
    
    badge.innerText = cantidadTotal;
    badge.classList.add('visible');
}

function pedirCarritoPorWhatsApp() {
    if (carrito.length === 0) return;

    let mensaje = `¡Hola! 👋 Vengo del catálogo web y quiero hacer este pedido múltiple:\n\n`;
    let total = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        mensaje += `▪️ ${item.cantidad}x *${item.titulo}* (${Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(subtotal)})\n`;
    });

    mensaje += `\n💰 *TOTAL DEL PEDIDO: ${Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(total)}*\n\n¿Tienen disponibilidad y delivery?`;
    
    const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
}

window.comprarPorWhatsApp = function(titulo, precio) {
    const precioFmt = Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(precio);
    const mensaje = `¡Hola! 👋 Vengo del catálogo web.\n\nMe interesa pedir directo el libro: *${titulo}*.\n💰 Precio listado: ${precioFmt}\n\n¿Tienen stock disponible y hacen delivery?`;
    const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
};
