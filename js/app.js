// app.js
let isAdmin = localStorage.getItem("isAdmin") === "true";

// Referencias a elementos comunes
const overlay = document.getElementById('overlay');
const sideMenu = document.getElementById("sideMenu");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const closeMenuBtn = document.getElementById("closeMenuBtn");

// Renderizar libros en pantalla
function renderBooks() {
    const grid = document.getElementById("booksGrid");
    let filtered = libros;

    if (currentGenre !== "all") {
        filtered = filtered.filter(book => book.genero === currentGenre);
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput && searchInput.value.trim() !== "") {
        const query = searchInput.value.trim().toLowerCase();
        filtered = filtered.filter(book => 
            book.titulo.toLowerCase().includes(query) || 
            (book.autor && book.autor.toLowerCase().includes(query))
        );
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <h2>No hay libros aquí</h2>
                <p>Intenta buscando con otras palabras o en otra categoría.</p>
            </div>`;
        return;
    }

    grid.innerHTML = filtered.map(book => `
        <div class="book-card" style="position:relative;">
            ${isAdmin ? `
            <button style="position:absolute; top: 10px; right: 10px; z-index:10; background: rgba(37,99,235,0.9); color:white; border:none; padding:8px 12px; border-radius:50%; font-size:1.2rem; cursor:pointer;" onclick="openAdminEditBook(${book.id})" title="Editar"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
            <button style="position:absolute; top: 10px; left: 10px; z-index:10; background: rgba(220,38,38,0.9); color:white; border:none; padding:8px 12px; border-radius:50%; font-size:1.2rem; cursor:pointer;" onclick="borrarLibroLocal(${book.id})" title="Borrar"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
            ` : ''}
            <img src="${book.img}" alt="Portada de ${book.titulo}" class="book-cover" width="500" height="750" fetchpriority="high">
            <div class="book-category">${book.genero.replace('desarrollo', 'Desarrollo Personal')}</div>
            <div class="book-title">${book.titulo}</div>
            <div class="book-author">${book.autor}</div>
            
            <div class="card-bottom">
                <div class="price">${Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG', minimumFractionDigits: 0 }).format(book.precio)}</div>
                <div class="actions-group">
                    <button class="magic-btn" onclick="generarResumenMagico('${book.titulo}', '${book.autor}')" title="✨ Resumen generado por IA" aria-label="Generar resumen de ${book.titulo}"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg></button>
                    ${!isAdmin ? `
                    <button class="magic-btn" onclick="agregarAlCarrito(${book.id})" title="Añadir al Carrito" aria-label="Añadir ${book.titulo} al carrito"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" style="margin-right:2px"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></button>
                    <button class="buy-btn" onclick="comprarPorWhatsApp('${book.titulo}', ${book.precio})" title="Comprar directo">Pedir</button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join("");
}

// Eventos de botones de categoría
document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentGenre = btn.getAttribute("data-genre");
        renderBooks();
    });
});

// Menú Lateral
function openMenu() {
    sideMenu.classList.add("open");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeMenu() {
    sideMenu.classList.remove("open");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
}

menuToggleBtn.addEventListener("click", openMenu);
closeMenuBtn.addEventListener("click", closeMenu);

document.getElementById("logoHome").addEventListener("click", () => {
    document.querySelector('.cat-btn[data-genre="all"]').click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Arrancar vista inicial
document.addEventListener('DOMContentLoaded', () => {
    verificarEstadoAdmin();
    renderBooks();

    // Evento del buscador
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            renderBooks();
        });
    }
});

// ================= LÓGICA DE ADMINISTRADOR IN-LINE =================
function toggleAdminMode() {
    if (isAdmin) {
        if(confirm("¿Desactivar modo Administrador?")) {
            localStorage.setItem("isAdmin", "false");
            window.location.reload();
        }
        return;
    }

    const pass = prompt("Acceso Restringido. Contraseña:");
    if (pass === "1234") {
        localStorage.setItem("isAdmin", "true");
        window.location.reload();
    } else if(pass !== null) {
        alert("Contraseña incorrecta.");
    }
}

function verificarEstadoAdmin() {
    if (isAdmin) {
        if (document.getElementById("adminBadge")) document.getElementById("adminBadge").style.display = "block";
        if (document.getElementById("adminAddBtn")) document.getElementById("adminAddBtn").style.display = "block";
    }
}

function openAdminNewBook() {
    document.getElementById("adminModalTitle").innerText = "Añadir Nuevo Libro";
    document.getElementById("adminBookId").value = "";
    document.getElementById("adminBookTitle").value = "";
    document.getElementById("adminBookAuthor").value = "";
    document.getElementById("adminBookPrice").value = "";
    document.getElementById("adminBookImg").value = "";
    document.getElementById("adminBookGenre").value = "desarrollo";
    
    document.getElementById("overlay").style.display = "block";
    document.getElementById("adminBookModal").classList.add("active");
}

function openAdminEditBook(id) {
    const libro = libros.find(l => l.id === id);
    if(!libro) return;
    
    document.getElementById("adminModalTitle").innerText = "Editar Libro";
    document.getElementById("adminBookId").value = libro.id;
    document.getElementById("adminBookTitle").value = libro.titulo;
    document.getElementById("adminBookAuthor").value = libro.autor;
    document.getElementById("adminBookPrice").value = libro.precio;
    document.getElementById("adminBookImg").value = libro.img;
    document.getElementById("adminBookGenre").value = libro.genero;
    
    document.getElementById("overlay").style.display = "block";
    document.getElementById("adminBookModal").classList.add("active");
}

function closeAdminModal() {
    document.getElementById("overlay").style.display = "none";
    document.getElementById("adminBookModal").classList.remove("active");
}

function saveAdminBook() {
    const idInput = document.getElementById("adminBookId").value;
    const titulo = document.getElementById("adminBookTitle").value.trim();
    const autor = document.getElementById("adminBookAuthor").value.trim();
    const genero = document.getElementById("adminBookGenre").value;
    const precio = parseFloat(document.getElementById("adminBookPrice").value);
    const img = document.getElementById("adminBookImg").value.trim();

    if (!titulo || !autor || isNaN(precio) || !img) {
        alert("Completa todos los campos correctamente.");
        return;
    }

    if (idInput === "") {
        // Nuevo id = maxId + 1
        let maxId = 0;
        libros.forEach(l => { if(l.id > maxId) maxId = l.id; });
        libros.unshift({ id: maxId + 1, titulo, autor, genero, precio, img });
    } else {
        const id = parseInt(idInput);
        const index = libros.findIndex(l => l.id === id);
        if(index > -1) {
            libros[index] = { ...libros[index], titulo, autor, genero, precio, img };
        }
    }

    // Persistir en LocalStorage
    localStorage.setItem("admin_libros", JSON.stringify(libros));
    
    closeAdminModal();
    renderBooks();
}

function borrarLibroLocal(id) {
    if(confirm("¿Estás súper seguro de borrar este libro de tu LocalStorage?")) {
        const index = libros.findIndex(l => l.id === id);
        if(index > -1) {
            libros.splice(index, 1);
            localStorage.setItem("admin_libros", JSON.stringify(libros));
            renderBooks();
        }
    }
}
