/**
     * Application Module
     * Encapsulates state and logic for clean, production-ready execution.
     */
const App = (() => {
    // --- State ---
    let files = [];

    // --- DOM Elements ---
    const els = {
        input: document.getElementById('file-input'),
        grid: document.getElementById('preview-grid'),
        count: document.getElementById('file-count'),
        modal: document.getElementById('settings-modal'),
        btnGen: document.getElementById('btn-generate')
    };

    // --- Icons (SVGs) ---
    const icons = {
        rotate: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>`,
        trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
        plus: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
    };

    // --- Initialization ---
    function init() {
        // Setup File Input
        els.input.addEventListener('change', handleFileUpload);

        // Setup Drag & Drop Reordering
        new Sortable(els.grid, {
            animation: 200,
            filter: '.no-drag', // Prevent dragging the Add button
            onEnd: () => {
                const cards = Array.from(els.grid.querySelectorAll('.img-card'));
                files = cards.map(card => files.find(f => f.id === card.dataset.id));
            }
        });

        render();
    }

    // --- File Handling ---
    function handleFileUpload(e) {
        const newFiles = Array.from(e.target.files);
        newFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                files.push({
                    id: 'img_' + Math.random().toString(36).substr(2, 9),
                    src: event.target.result,
                    rotation: 0
                });
                render();
            };
            reader.readAsDataURL(file);
        });
        e.target.value = ''; // Reset input
    }

    // --- Rendering ---
    function render() {
        els.count.innerText = `${files.length} File${files.length !== 1 ? 's' : ''}`;
        els.grid.innerHTML = '';

        // Render Images
        files.forEach(file => {
            const card = document.createElement('div');
            card.className = 'img-card';
            card.dataset.id = file.id;

            card.innerHTML = `
                    <div class="img-viewport">
                        <img src="${file.src}" style="transform: rotate(${file.rotation}deg)" alt="Uploaded Image">
                    </div>
                    <div class="card-actions">
                        <button class="btn-icon" onclick="App.rotateImage('${file.id}')" aria-label="Rotate Image" title="Rotate 90°">
                            ${icons.rotate}
                        </button>
                        <button class="btn-icon danger" onclick="App.removeImage('${file.id}')" aria-label="Delete Image" title="Delete">
                            ${icons.trash}
                        </button>
                    </div>
                `;
            els.grid.appendChild(card);
        });

        // Render Dynamic Dropzone
        const dropClass = files.length === 0 ? 'drop-zone empty-state no-drag' : 'drop-zone card-state no-drag';
        const dropText = files.length === 0 ? 'Click or Drag Images Here' : 'Add More';

        const dropZone = document.createElement('div');
        dropZone.className = dropClass;
        dropZone.onclick = triggerUpload;
        dropZone.innerHTML = `${icons.plus}<span style="font-weight:500; font-size:14px;">${dropText}</span>`;

        els.grid.appendChild(dropZone);
    }

    // --- Actions ---
    function triggerUpload() { els.input.click(); }

    function rotateImage(id) {
        const file = files.find(f => f.id === id);
        if (file) file.rotation = (file.rotation + 90) % 360;
        render();
    }

    function removeImage(id) {
        files = files.filter(f => f.id !== id);
        render();
    }

    // --- Modal Control ---
    function openModal() {
        if (files.length === 0) return alert("Please add at least one image before exporting.");
        els.modal.classList.add('active');
    }

    function closeModal() { els.modal.classList.remove('active'); }

    function handleModalOverlayClick(e) {
        if (e.target === els.modal) closeModal(); // Close if clicking background
    }

    // --- PDF Engine (Canvas Processor) ---
    function processCanvas(src, rotation, quality) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const nw = img.naturalWidth;
                const nh = img.naturalHeight;
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                if (rotation === 90 || rotation === 270) {
                    canvas.width = nh; canvas.height = nw;
                } else {
                    canvas.width = nw; canvas.height = nh;
                }

                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate((rotation * Math.PI) / 180);
                ctx.drawImage(img, -nw / 2, -nh / 2, nw, nh);

                resolve({
                    src: canvas.toDataURL('image/jpeg', quality),
                    w: canvas.width,
                    h: canvas.height
                });
            };
            img.src = src;
        });
    }

    async function generatePDF() {
        // UI Loading State
        const originalBtnHtml = els.btnGen.innerHTML;
        els.btnGen.disabled = true;
        els.btnGen.innerHTML = `<svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg> Processing...`;

        try {
            const { jsPDF } = window.jspdf;
            const format = document.getElementById('pdf-format').value;
            const orientationPref = document.getElementById('pdf-orientation').value;
            const margin = parseInt(document.getElementById('pdf-margin').value) || 0;
            const quality = parseFloat(document.getElementById('pdf-quality').value);

            // Process all images to strip EXIF and bake rotation
            const processed = await Promise.all(files.map(f => processCanvas(f.src, f.rotation, quality)));

            // Determine First Page Layout
            let firstOrient = orientationPref === 'auto' ? (processed[0].w > processed[0].h ? 'l' : 'p') : orientationPref;
            const doc = new jsPDF({ unit: 'mm', format: format, orientation: firstOrient });

            // Construct Document
            processed.forEach((item, index) => {
                let pageOrient = orientationPref === 'auto' ? (item.w > item.h ? 'l' : 'p') : orientationPref;
                if (index > 0) doc.addPage(format, pageOrient);

                const safeW = doc.internal.pageSize.getWidth() - (margin * 2);
                const safeH = doc.internal.pageSize.getHeight() - (margin * 2);
                const ratio = item.w / item.h;

                let drawW = safeW, drawH = safeW / ratio;
                if (drawH > safeH) { drawH = safeH; drawW = safeH * ratio; }

                const x = margin + (safeW - drawW) / 2;
                const y = margin + (safeH - drawH) / 2;

                doc.addImage(item.src, 'JPEG', x, y, drawW, drawH);
            });

            doc.save('document.pdf');
            closeModal();
        } catch (error) {
            console.error("PDF Generation Error: ", error);
            alert("An error occurred. Please try again.");
        } finally {
            // Restore UI State
            els.btnGen.disabled = false;
            els.btnGen.innerHTML = originalBtnHtml;
        }
    }

    // Expose Public Methods
    return { init, triggerUpload, rotateImage, removeImage, openModal, closeModal, handleModalOverlayClick, generatePDF };
})();

// Boot App
document.addEventListener('DOMContentLoaded', App.init);