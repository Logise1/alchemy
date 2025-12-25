// DOM Elements
const canvasArea = document.getElementById('canvas-area');
const elementsList = document.getElementById('elements-list');
const searchInput = document.getElementById('search-input');
const clearCanvasBtn = document.getElementById('clear-canvas');
const resetProgressBtn = document.getElementById('reset-progress');
const toastContainer = document.getElementById('toast-container');

// State
let discovered = new Set(); // Set of IDs
let elementsOnCanvas = []; // Array of { id, x, y, instanceId, domElement }
let instanceCounter = 0;

// Initialize
function init() {
    loadProgress();
    if (discovered.size === 0) {
        INITIAL_ELEMENTS.forEach(el => discovered.add(JSON.stringify(el)));
    }
    renderSidebar();

    // Events
    searchInput.addEventListener('input', renderSidebar);
    clearCanvasBtn.addEventListener('click', clearCanvas);
    resetProgressBtn.addEventListener('click', resetProgress);

    // Canvas Drop Zone
    canvasArea.addEventListener('dragover', (e) => e.preventDefault());
    canvasArea.addEventListener('drop', handleCanvasDrop);
}

// Sidebar Rendering
function renderSidebar() {
    elementsList.innerHTML = '';
    const query = searchInput.value.toLowerCase();

    const discoveredArray = Array.from(discovered).map(str => JSON.parse(str));
    // Sort: Initial elements first, then alphabetical
    discoveredArray.sort((a, b) => {
        const aInit = INITIAL_ELEMENTS.some(ie => ie.id === a.id);
        const bInit = INITIAL_ELEMENTS.some(ie => ie.id === b.id);
        if (aInit && !bInit) return -1;
        if (!aInit && bInit) return 1;
        return a.name.localeCompare(b.name);
    });

    discoveredArray.forEach(el => {
        if (el.name.toLowerCase().includes(query)) {
            const card = document.createElement('div');
            card.className = 'element-card';
            card.draggable = true;
            card.innerHTML = `
                <div class="element-icon">${el.emoji}</div>
                <div class="element-name">${el.name}</div>
            `;

            // Drag start from sidebar
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('application/json', JSON.stringify(el));
                e.dataTransfer.effectAllowed = 'copy';
            });

            // Also allow click to spawn in center (mobile friendly fallback)
            card.addEventListener('click', () => {
                spawnElement(el, canvasArea.clientWidth / 2 + (Math.random() * 40 - 20), canvasArea.clientHeight / 2 + (Math.random() * 40 - 20));
            });

            elementsList.appendChild(card);
        }
    });
}

// Canvas Handling
function handleCanvasDrop(e) {
    e.preventDefault();
    const data = e.dataTransfer.getData('application/json');
    if (!data) return; // Might be internal drag

    // Check if it's coming from sidebar
    try {
        const el = JSON.parse(data);
        const rect = canvasArea.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        spawnElement(el, x, y);
    } catch (err) {
        // Internal move handled by mouse event listeners on elements roughly, 
        // but native DnD is tricky for free positioning without "effectAllowed = move".
        // We will implement custom internal drag for smoother experience.
    }
}

function spawnElement(elementData, x, y) {
    const instanceId = `inst-${instanceCounter++}`;
    const elDiv = document.createElement('div');
    elDiv.className = 'canvas-element';
    elDiv.id = instanceId;
    elDiv.innerHTML = `
        <span style="font-size: 1.5rem;">${elementData.emoji}</span>
        <span style="font-weight: 500;">${elementData.name}</span>
    `;

    // Position (centered on coordinate)
    elDiv.style.left = `${x}px`;
    elDiv.style.top = `${y}px`;

    // Adjust after render to center exactly
    // We do this via transform: translate(-50%, -50%) in render or manually subtract
    // For now let's just set raw left/top and rely on CSS or offset.
    // Better: wait for append, then adjust.

    canvasArea.appendChild(elDiv);

    // Re-center based on width/height
    const w = elDiv.offsetWidth;
    const h = elDiv.offsetHeight;
    elDiv.style.left = `${x - w / 2}px`;
    elDiv.style.top = `${y - h / 2}px`;

    const elementObj = {
        id: elementData.id,
        name: elementData.name,
        emoji: elementData.emoji,
        instanceId: instanceId,
        domElement: elDiv,
        x: x - w / 2,
        y: y - h / 2,
        w: w,
        h: h
    };

    elementsOnCanvas.push(elementObj);

    makeDraggable(elementObj);
}

function makeDraggable(elObj) {
    let isDragging = false;
    let startX, startY;
    let initialLeft, initialTop;

    const el = elObj.domElement;

    el.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialLeft = elObj.x;
        initialTop = elObj.y;
        el.style.zIndex = 1000;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        elObj.x = initialLeft + dx;
        elObj.y = initialTop + dy;

        el.style.left = `${elObj.x}px`;
        el.style.top = `${elObj.y}px`;

        // Highlight potential connections
        checkProximity(elObj);
    });

    window.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        el.style.zIndex = '';

        // Check collision for merge
        const target = findCollision(elObj);
        if (target) {
            combine(elObj, target);
        }
    });

    // Touch support (basic)
    el.addEventListener('touchstart', (e) => {
        isDragging = true;
        const touch = e.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        initialLeft = elObj.x;
        initialTop = elObj.y;
        el.style.zIndex = 1000;
        e.preventDefault(); // prevent scroll
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;

        elObj.x = initialLeft + dx;
        elObj.y = initialTop + dy;

        el.style.left = `${elObj.x}px`;
        el.style.top = `${elObj.y}px`;
        checkProximity(elObj);
    }, { passive: false });

    window.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        el.style.zIndex = '';
        const target = findCollision(elObj);
        if (target) {
            combine(elObj, target);
        }
    });

}

function checkProximity(activeEl) {
    const threshold = 50;
    let nearest = null;
    let minDist = Infinity;

    // Reset styles
    elementsOnCanvas.forEach(obj => {
        if (obj !== activeEl) {
            obj.domElement.classList.remove('combining');
        }
    });

    activeEl.domElement.classList.remove('combining');

    elementsOnCanvas.forEach(target => {
        if (target === activeEl) return;

        const dist = getDistance(activeEl, target);
        if (dist < threshold) {
            target.domElement.classList.add('combining');
            activeEl.domElement.classList.add('combining');
        }
    });
}

function findCollision(activeEl) {
    const threshold = 50; // pixel distance to trigger merge

    // Sort by distance to find closest valid collision
    const candidates = elementsOnCanvas
        .filter(target => target !== activeEl)
        .map(target => ({ target, dist: getDistance(activeEl, target) }))
        .filter(item => item.dist < threshold)
        .sort((a, b) => a.dist - b.dist);

    if (candidates.length > 0) {
        return candidates[0].target;
    }
    return null;
}

function getDistance(el1, el2) {
    // Center to center distance
    const c1 = { x: el1.x + el1.w / 2, y: el1.y + el1.h / 2 };
    const c2 = { x: el2.x + el2.w / 2, y: el2.y + el2.h / 2 };
    return Math.sqrt(Math.pow(c1.x - c2.x, 2) + Math.pow(c1.y - c2.y, 2));
}

async function combine(el1, el2) {
    // 1. Try local lookup first
    let result = getResult(el1.id, el2.id);

    // 2. If no local result, try Mistral API
    if (!result) {
        const loadingToast = showToast(`Combinando ${el1.emoji} + ${el2.emoji}...`, 0); // 0 = persistent
        el1.domElement.classList.add('loading-combine');
        el2.domElement.classList.add('loading-combine');

        try {
            result = await fetchMistralRecipe(el1, el2);
        } catch (err) {
            console.error("Mistral API Error:", err);
            if (loadingToast) loadingToast.remove();
            showToast("Error al combinar. Intenta de nuevo.");
        } finally {
            el1.domElement.classList.remove('loading-combine');
            el2.domElement.classList.remove('loading-combine');
            if (loadingToast) loadingToast.remove();
        }
    }

    if (result) {
        // Remove parents
        removeElement(el1);
        removeElement(el2);

        // Spawn Child at midpoint
        const mx = (el1.x + el2.x) / 2;
        const my = (el1.y + el2.y) / 2;

        // Offset slightly to ensure visible center spawn
        const childW = 100; // approx
        spawnElement(result, mx + childW / 2, my + 15);

        // Discovery Check
        const alreadyDiscovered = Array.from(discovered).some(json => JSON.parse(json).id === result.id);
        if (!alreadyDiscovered) {
            discovered.add(JSON.stringify(result));
            saveProgress();
            renderSidebar();
            showToast(`¡Has descubierto ${result.emoji} ${result.name}!`);

            // Optional: Add to local Extra Recipes cache for this session?
            // EXTRA_RECIPES.push({ inputs: [el1.id, el2.id], result: result });
        }
    } else {
        // No match visual feedback
        el1.domElement.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 200 });
        el2.domElement.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 200 });
    }
}

async function fetchMistralRecipe(el1, el2) {
    const apiKey = "evxly62Xv91b752fbnHA2I3HD988C5RT";
    const url = "https://api.mistral.ai/v1/chat/completions";

    const prompt = `Combinas "${el1.name}" y "${el2.name}".
    IMPORTANTE: NO combines simplemente los nombres (como "AguaFuego").
    Crea algo NUEVO que surja de la interacción lógica, científica o simbólica de estos dos elementos.
    Responde SOLAMENTE con un objeto JSON válido con este formato:
    {
        "id": "identificador_unico_en_ingles_minusculas",
        "name": "Nombre en Ingles (Capitalized)",
        "emoji": "emoji_unico"
    }
    Usa 'seed: 1' para consistencia.`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "mistral-small-latest",
                messages: [
                    { role: "system", content: "You are a creative alchemy game engine. logic: 100%. creativity: 100%. Do not just lazy merge words." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.7,
                random_seed: 1,
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            throw new Error(`API status: ${response.status}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        return JSON.parse(content);
    } catch (e) {
        console.error(e);
        return null;
    }
}

function removeElement(elObj) {
    elObj.domElement.remove();
    elementsOnCanvas = elementsOnCanvas.filter(e => e !== elObj);
}

function clearCanvas() {
    elementsOnCanvas.forEach(el => el.domElement.remove());
    elementsOnCanvas = [];
}

function resetProgress() {
    if (confirm('¿Seguro que quieres borrar todo tu progreso?')) {
        discovered = new Set();
        elementsOnCanvas = [];
        canvasArea.innerHTML = '<div class="canvas-instruction">Arrastra elementos aquí para combinar</div>'; // naive clear
        localStorage.removeItem('infinite_craft_save');
        init();
    }
}

function saveProgress() {
    const data = Array.from(discovered);
    localStorage.setItem('infinite_craft_save', JSON.stringify(data));
}

function loadProgress() {
    const saved = localStorage.getItem('infinite_craft_save');
    if (saved) {
        const data = JSON.parse(saved);
        discovered = new Set(data);
    }
}

function showToast(msg, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'discovery-toast';
    toast.innerText = msg;
    toastContainer.appendChild(toast);

    if (duration > 0) {
        setTimeout(() => {
            toast.style.animation = 'slideUp 0.5s reverse forwards';
            setTimeout(() => toast.remove(), 500);
        }, duration);
    }

    return toast;
}

// Start
init();
