# Local-First Document Workspace

A minimalist, high-performance web workspace featuring document formatting and conversion tools. Designed with a strict focus on user privacy and local-first execution.

## 🚀 Live Demo
**[View the Live Workspace Here](https://aadamiqbal111.github.io/)** *(Note: Ensure this matches your exact GitHub Pages URL)*

---

## 💡 The Philosophy
Most free online document converters operate on a predatory model: you upload your files to their remote servers, they process them in the cloud, and then you download the result. This creates a massive vulnerability where your academic notes, personal documents, and sensitive data are temporarily (or permanently) stored on unknown servers, completely out of your control.

This workspace is engineered with a strict **Zero-Trust, Local-First Architecture**. Whether you are formatting AI-generated markdown or compiling images into a PDF, all processing happens directly inside your web browser[cite: 15]. 

*   **No server uploads**[cite: 15].
*   **No backend databases**[cite: 15].
*   **No hidden API calls**[cite: 15].

Because your files never leave your device, this tool isn't just faster than cloud-based alternatives—it offers absolute, uncompromising data security[cite: 15].

---

## 🛠️ Included Tools

### 1. AI Output Formatter
*   **Purpose:** A secure way to compile LaTeX/Markdown notes and format assignments swiftly without compromising your workflow or privacy[cite: 15].
*   **Features:** Live preview rendering, Markdown parsing, LaTeX mathematical formula support, and customizable PDF typography controls (fonts, line spacing, margins).

### 2. Img2PDF Converter
*   **Purpose:** Convert image documents directly in your browser[cite: 15].
*   **Features:** Drag-and-drop reordering, image rotation, customizable page sizing (A4, Letter, Tabloid), and adjustable image quality settings for optimized file sizes.

---

## 💻 Tech Stack
This project operates entirely on the client side, ensuring true local execution without external dependencies processing your data.

*   **Core:** HTML5, CSS3, Vanilla JavaScript
*   **[Marked.js](https://marked.js.org/):** Markdown parsing.
*   **[KaTeX](https://katex.org/):** Lightning-fast LaTeX math rendering.
*   **[jsPDF](https://github.com/parallax/jsPDF):** Client-side PDF generation engine.
*   **[Sortable.js](https://sortablejs.github.io/Sortable/):** Drag-and-drop DOM physics.
*   **Form Integration:** FormSubmit (for static site contact form routing).

---

## 🚀 How to Use (Local Setup)
Since this project is completely serverless, you do not need any package managers or build tools to run it locally.

1. Clone the repository:
   ```bash
   git clone [https://github.com/aadamiqbal111/your-repo-name.git](https://github.com/aadamiqbal111/your-repo-name.git)