import * as htmlToImage from 'html-to-image';
import download from 'downloadjs';
import { jsPDF } from 'jspdf';
import { TEMPLATES } from '../config/templates';

export const exportMap = async (elementId, format = 'png') => {
    const node = document.getElementById(elementId);
    if (!node) return;

    // Get dimensions from the node (which should match template mm)
    const width = node.offsetWidth;
    const height = node.offsetHeight;

    const options = {
        width: width,
        height: height,
        pixelRatio: 300 / 96, // 300 DPI
    };

    try {
        if (format === 'svg') {
            const dataUrl = await htmlToImage.toSvg(node, options);
            download(dataUrl, 'map-export.svg');
        } else {
            const dataUrl = await htmlToImage.toPng(node, options);
            download(dataUrl, 'map-export.png');
        }
    } catch (error) {
        console.error('Export failed:', error);
        alert('Export failed. See console for details.');
    }
};

export const exportBooklet = async (pages, renderPageCallback) => {
    // renderPageCallback is a function that sets the active page and waits for render
    // However, since we can't easily "wait for render" in a loop without complex logic,
    // a better approach for this MVP is to assume the user is exporting the CURRENT state
    // OR, we iterate, set state, wait, capture.

    // Actually, a simpler way for MVP:
    // We can't easily capture "hidden" pages. 
    // We might need to rely on the user exporting one by one, OR
    // we implement a "Export All" that cycles through them.

    // Let's try the cycle approach.

    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4' // Default, will change per page
    });

    // Remove default first page
    doc.deletePage(1);

    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];

        // 1. Activate page (we need to pass a setter from App)
        await renderPageCallback(page.id);

        // 2. Wait a bit for Leaflet to render tiles
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 3. Capture
        const node = document.getElementById('map-export-target');
        const template = TEMPLATES[page.templateId] || TEMPLATES['a5-portrait'];

        const options = {
            width: node.offsetWidth,
            height: node.offsetHeight,
            pixelRatio: 2, // Lower DPI for PDF to keep size manageable, or 300/96 for high qual
        };

        const imgData = await htmlToImage.toPng(node, options);

        // 4. Add to PDF
        doc.addPage([template.widthMm, template.heightMm], template.widthMm > template.heightMm ? 'landscape' : 'portrait');
        doc.addImage(imgData, 'PNG', 0, 0, template.widthMm, template.heightMm);
    }

    doc.save('map-booklet.pdf');
};

