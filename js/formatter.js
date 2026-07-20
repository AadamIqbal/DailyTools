let timeout = null;

/* --- UI LOGIC --- */
function toggleMobileMenu() {
    const toolbar = document.getElementById('main-toolbar');
    toolbar.classList.toggle('show');
}

/* --- RENDERING ENGINE --- */
function updatePreview() {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        let text = document.getElementById('editor').value;
        const preview = document.getElementById('preview');

        if (!window.katex || !window.marked) return;

        const mathBlocks = [];

        function renderAndProtect(match, content, isDisplay) {
            let safeContent = content.replace(/(?<!\\)%/g, '\\%');
            try {
                const html = katex.renderToString(safeContent, { displayMode: isDisplay, throwOnError: false });
                mathBlocks.push(html);
                return `%%%MATH_BLOCK_${mathBlocks.length - 1}%%%`;
            } catch (e) { return match; }
        }

        text = text.replace(/\$\$([\s\S]+?)\$\$/g, (m, c) => renderAndProtect(m, c, true));
        text = text.replace(/\\\[([\s\S]+?)\\\]/g, (m, c) => renderAndProtect(m, c, true));
        text = text.replace(/\\\(([\s\S]+?)\\\)/g, (m, c) => renderAndProtect(m, c, false));
        text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\n])+?)(?<![\s\\])\$/g, (m, content) => {
            if (/^\d/.test(content) && !/[+\-*\/=^_{}\\]/.test(content)) return m;
            return renderAndProtect(m, content, false);
        });

        let html = marked.parse(text);

        html = html.replace(/%%%MATH_BLOCK_(\d+)%%%/g, (match, index) => {
            return mathBlocks[index];
        });

        preview.innerHTML = html;

    }, 300);
}

/* --- MODAL FORMATTING --- */
function openModal() {
    document.getElementById('modal-overlay').style.display = 'flex';
    applyFormatting();
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
}

function applyFormatting() {
    const bodyFont = document.getElementById('body-font').value;
    const fontSize = document.getElementById('font-size').value + 'px';
    const lineHeight = document.getElementById('line-height').value;
    const bodyColor = document.getElementById('body-color').value;

    const headingFont = document.getElementById('heading-font').value;
    const headingColor = document.getElementById('heading-color').value;

    const margin = document.getElementById('page-margin').value;

    document.getElementById('dynamic-user-styles').innerHTML = `
                /* Body Typography */
                #preview {
                    font-family: ${bodyFont};
                    font-size: ${fontSize};
                    line-height: ${lineHeight};
                    color: ${bodyColor};
                }
                
                /* Heading AND Table Header Typography */
                #preview h1, #preview h2, #preview h3, #preview h4, #preview h5, #preview h6, #preview th {
                    font-family: ${headingFont};
                    color: ${headingColor};
                }

                /* Margins isolated to Headings only so Tables don't break */
                #preview h1, #preview h2, #preview h3, #preview h4, #preview h5, #preview h6 {
                    margin-top: 1.5em;
                    margin-bottom: 0.5em;
                }

                /* Print Engine Margins */
                @media print {
                    @page { margin: ${margin}; }
                }
            `;
}

function generatePDF() {
    closeModal();
    setTimeout(() => {
        window.print();
    }, 300);
}