// ai.js

// --- LÓGICA DE BOTÓN FLOTANTE Y ARRASTRE ---
const dragItem = document.getElementById("floatingAiBtn");
const aiPopover = document.getElementById("aiPopover");
const aiInput = document.getElementById("aiInput");

let active = false;
let isDragging = false;
let currentX;
let currentY;
let initialX;
let initialY;
let xOffset = 0;
let yOffset = 0;

// Eventos para Desktop y Móvil
dragItem.addEventListener("touchstart", dragStart, { passive: false });
document.addEventListener("touchend", dragEnd, { passive: false });
document.addEventListener("touchmove", drag, { passive: false });

dragItem.addEventListener("mousedown", dragStart, false);
document.addEventListener("mouseup", dragEnd, false);
document.addEventListener("mousemove", drag, false);

function dragStart(e) {
    if (e.type === "touchstart") {
        initialX = e.touches[0].clientX - xOffset;
        initialY = e.touches[0].clientY - yOffset;
    } else {
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
    }

    if (e.target === dragItem || dragItem.contains(e.target)) {
        active = true;
        isDragging = false; // Reiniciar estado al hacer clic
    }
}

function drag(e) {
    if (active) {
        e.preventDefault();
        isDragging = true; // Si se mueve el mouse/dedo, está arrastrando

        if (e.type === "touchmove") {
            currentX = e.touches[0].clientX - initialX;
            currentY = e.touches[0].clientY - initialY;
        } else {
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
        }

        xOffset = currentX;
        yOffset = currentY;

        setTranslate(currentX, currentY, dragItem);
    }
}

function dragEnd(e) {
    initialX = currentX;
    initialY = currentY;
    active = false;
}

function setTranslate(xPos, yPos, el) {
    el.style.transform = `translate3d(${xPos}px, ${yPos}px, 0)`;
}

// Toggle Popover al hacer click (solo si NO se estaba arrastrando)
dragItem.addEventListener("click", (e) => {
    if (!isDragging) {
        toggleAiPopover();
    }
});

function toggleAiPopover() {
    const isShowing = aiPopover.classList.contains("show");
    
    if (isShowing) {
        closeAiPopover();
    } else {
        aiPopover.classList.add("show");
        
        // Posicionar el popover cerca del botón
        const rect = dragItem.getBoundingClientRect();
        let popTop = rect.top - aiPopover.offsetHeight - 15;
        let popLeft = rect.left + (rect.width / 2) - (aiPopover.offsetWidth / 2);

        // Ajustes si se sale de la pantalla
        if (popTop < 0) popTop = rect.bottom + 15; // Si no hay espacio arriba, lo pone abajo
        if (popLeft < 10) popLeft = 10;
        if (popLeft + aiPopover.offsetWidth > window.innerWidth) {
            popLeft = window.innerWidth - aiPopover.offsetWidth - 10;
        }

        aiPopover.style.top = popTop + "px";
        aiPopover.style.left = popLeft + "px";
        
        setTimeout(() => aiInput.focus(), 100);
    }
}

function closeAiPopover() {
    aiPopover.classList.remove("show");
}

// Cerrar el popover si se hace click fuera
document.addEventListener("mousedown", (e) => {
    if (aiPopover.classList.contains("show") && !aiPopover.contains(e.target) && !dragItem.contains(e.target)) {
        closeAiPopover();
    }
});


// --- INTEGRACIÓN GEMINI API ---
const apiKey = ""; // API Key proveída por el entorno

async function callGeminiAPI(promptText) {
    if (!apiKey || apiKey.trim() === "") {
        return "⚠️ ¡Falta tu API Key de Gemini! Por favor insértala en la primera línea del archivo js/ai.js para que la IA despierte.";
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    const payload = {
        contents: [{ parts: [{ text: promptText }] }]
    };

    const delays = [1000, 2000, 4000, 8000, 16000];
    
    for (let i = 0; i <= delays.length; i++) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
            
        } catch (error) {
            if (i === delays.length) {
                console.error("Gemini API Error tras reintentos:", error);
                return "Lo siento, la mente de nuestra IA está descansando en este momento. Intenta de nuevo en unos segundos.";
            }
            await new Promise(resolve => setTimeout(resolve, delays[i]));
        }
    }
}

// --- MANEJO DEL MODAL PRINCIPAL ---
const modal = document.getElementById('geminiModal');
const modalContent = document.getElementById('modalContent');
// overlay está en app.js

function openModal(title) {
    document.getElementById('modalTitle').innerHTML = title;
    modal.classList.add('active');
    overlay.classList.add('active');
}

function closeModal() {
    modal.classList.remove('active');
    overlay.classList.remove('active');
}

overlay.addEventListener('click', () => {
    closeModal();
    if(typeof closeMenu === "function") closeMenu(); 
    if(typeof cerrarCarrito === "function") cerrarCarrito();
});

function showLoading() {
    modalContent.innerHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Nuestra IA está pensando…</p>
        </div>
    `;
}

// --- FUNCIONALIDADES IA ---

// 1. Resumen Mágico (Botón en el libro)
async function generarResumenMagico(titulo, autor) {
    openModal(`✨ Resumen de: ${titulo}`);
    showLoading();

    const prompt = `Actúa como un vendedor de libros entusiasta. Escribe un resumen MUY breve (máximo 2 oraciones) y persuasivo del libro "${titulo}" escrito por ${autor}. El objetivo es que el cliente se emocione y quiera comprarlo. No uses comillas al principio ni al final.`;

    const respuesta = await callGeminiAPI(prompt);
    
    modalContent.innerHTML = `
        <p><i>"${respuesta}"</i></p>
        <button class="buy-btn" style="margin-top: 20px; width: 100%; justify-content: center;" onclick="closeModal()">¡Entendido!</button>
    `;
}

// 2. Recomendador Inteligente (Desde el popover flotante)
async function pedirRecomendacionIA() {
    const userInput = aiInput.value.trim();
    if (!userInput) return;

    closeAiPopover(); // Cerramos el globito flotante
    openModal(`✨ Recomendación para ti`);
    showLoading();

    // Crear una lista de los libros disponibles - libros viene de data.js
    const catalogo = libros.map(l => `- ${l.titulo} por ${l.autor} (${l.genero})`).join("\n");

    const prompt = `
    Eres un experto librero de "Libros para Emprendedor". Aquí está tu catálogo de libros actual:
    ${catalogo}

    El cliente te dice: "${userInput}"

    Tu tarea:
    1. Selecciona el libro de tu catálogo que mejor se adapte a lo que busca el cliente.
    2. Si ninguno encaja perfectamente, recomienda el más parecido.
    3. Explícale por qué le encantará esa elección basándote en lo que pidió.
    4. Responde en un tono amigable, en español, y en no más de 3 oraciones cortas.
    `;

    const respuesta = await callGeminiAPI(prompt);
    
    modalContent.innerHTML = `
        <p>${respuesta}</p>
        <button class="buy-btn" style="margin-top: 20px; width: 100%; justify-content: center; background: #8e44ad;" onclick="closeModal()">Genial, ¡gracias!</button>
    `;
    
    aiInput.value = ""; // Limpiamos el input después de buscar
}
