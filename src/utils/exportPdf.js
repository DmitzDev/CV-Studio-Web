import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const PAGE_W_MM = 210;
const PAGE_H_MM = 297;

// Must stay in exact 1:1 lockstep with Preview.jsx A4 sheet metrics
const A4_WIDTH_PX = 794; // 210mm @ 96dpi
const A4_HEIGHT_PX = 1123; // 297mm @ 96dpi
const PAGE_MARGIN_Y_PX = 49; // 13mm top & bottom page margin
const PAGE_CONTENT_PX = A4_HEIGHT_PX - PAGE_MARGIN_Y_PX * 2; // 1025px printable slice
const RENDER_SCALE = 2.5; // ~240 DPI crisp text & sharp borders

export async function exportProfileToPdf(profile, targetPages = null) {
    const sourceSheet = document.querySelector('.cv-sheet');
    if (!sourceSheet) {
        throw new Error('CV preview sheet is not ready yet.');
    }

    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    const template = profile?.template || 'single';
    const isFullBleed = template === 'executive' || template === 'two-column';

    // Mount an unscaled 1:1 A4 clone off-screen so zoom level & mobile viewports
    // never distort or clip the exported PDF.
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    Object.assign(host.style, {
        position: 'fixed',
        left: '-99999px',
        top: '0',
        width: `${A4_WIDTH_PX}px`,
        background: '#ffffff',
        zIndex: '-1',
        pointerEvents: 'none',
        overflow: 'visible'
    });

    const clone = sourceSheet.cloneNode(true);
    Object.assign(clone.style, {
        width: `${A4_WIDTH_PX}px`,
        minWidth: `${A4_WIDTH_PX}px`,
        maxWidth: `${A4_WIDTH_PX}px`,
        minHeight: `${A4_HEIGHT_PX}px`,
        height: 'auto',
        transform: 'none',
        margin: '0',
        boxShadow: 'none',
        overflow: 'visible'
    });

    host.appendChild(clone);
    document.body.appendChild(host);

    try {
        const measuredHeight = clone.scrollHeight || A4_HEIGHT_PX;
        const sliceHeight = isFullBleed ? A4_HEIGHT_PX : PAGE_CONTENT_PX;
        const measurableContent = isFullBleed
            ? measuredHeight - 14
            : Math.max(1, measuredHeight - PAGE_MARGIN_Y_PX * 2 - 14);
        const computedPages = Math.max(1, Math.ceil(measurableContent / sliceHeight));
        const totalPages =
            typeof targetPages === 'number' && targetPages >= 1
                ? targetPages
                : computedPages;

        // Extend two-column sidebar rail cleanly to the bottom of the final page
        if (template === 'two-column') {
            clone.style.minHeight = `${totalPages * A4_HEIGHT_PX}px`;
        }

        const fullCanvas = await html2canvas(clone, {
            scale: RENDER_SCALE,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            width: A4_WIDTH_PX,
            windowWidth: A4_WIDTH_PX,
            logging: false
        });

        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true
        });

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = Math.round(A4_WIDTH_PX * RENDER_SCALE);
        pageCanvas.height = Math.round(A4_HEIGHT_PX * RENDER_SCALE);
        const ctx = pageCanvas.getContext('2d');

        for (let p = 0; p < totalPages; p++) {
            if (p > 0) doc.addPage();

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

            let srcY;
            let srcH;
            let destY;

            if (isFullBleed) {
                srcY = Math.round(p * A4_HEIGHT_PX * RENDER_SCALE);
                srcH = Math.min(pageCanvas.height, Math.max(0, fullCanvas.height - srcY));
                destY = 0;
            } else {
                const contentSlicePx = Math.round(PAGE_CONTENT_PX * RENDER_SCALE);
                srcY = Math.round((PAGE_MARGIN_Y_PX + p * PAGE_CONTENT_PX) * RENDER_SCALE);
                srcH = Math.min(contentSlicePx, Math.max(0, fullCanvas.height - srcY));
                destY = Math.round(PAGE_MARGIN_Y_PX * RENDER_SCALE);
            }

            if (srcH > 0) {
                ctx.drawImage(
                    fullCanvas,
                    0,
                    srcY,
                    fullCanvas.width,
                    srcH,
                    0,
                    destY,
                    pageCanvas.width,
                    srcH
                );
            }

            const imgData = pageCanvas.toDataURL('image/png');
            doc.addImage(imgData, 'PNG', 0, 0, PAGE_W_MM, PAGE_H_MM, undefined, 'FAST');
        }

        const personal = profile?.data?.personal || {};
        const cleanName = (personal.fullName || profile?.name || 'CV')
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '_');

        doc.save(`${cleanName || 'CV'}_Resume.pdf`);
    } finally {
        host.remove();
    }
}
