// src/services/pdf/pdfService.js
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Recursively walks all elements in a cloned DOM tree and replaces any
 * computed style values containing "oklch(...)" with safe hex/rgb fallbacks
 * so html2canvas doesn't choke on Tailwind v4 color functions.
 */
function sanitizeOklchColors(element) {
  if (!(element instanceof HTMLElement)) return;

  const computed = window.getComputedStyle(element);
  const propsToCheck = [
    'color',
    'background-color',
    'border-color',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'outline-color',
    'box-shadow',
    'text-decoration-color',
    'fill',
    'stroke',
  ];

  propsToCheck.forEach((prop) => {
    const value = computed.getPropertyValue(prop);
    if (value && value.includes('oklch')) {
      // Try to get the sRGB fallback by drawing to a tiny canvas.
      // If that doesn't work, reset to a safe default.
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = value;
        const px = ctx.getImageData(0, 0, 1, 1).data;
        const rgba = `rgba(${px[0]},${px[1]},${px[2]},${(px[3] / 255).toFixed(3)})`;
        element.style.setProperty(prop, rgba, 'important');
      } catch {
        // Fallback: transparent or black
        if (prop === 'color') {
          element.style.setProperty(prop, '#000000', 'important');
        } else if (prop === 'background-color') {
          element.style.setProperty(prop, '#ffffff', 'important');
        } else {
          element.style.setProperty(prop, 'transparent', 'important');
        }
      }
    }
  });

  Array.from(element.children).forEach((child) => sanitizeOklchColors(child));
}

export async function downloadInvoicePDF(elementId, invoiceNumber) {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Invoice element not found');

  // Clone into a hidden off-screen container so we can sanitize without
  // disturbing the live DOM.
  const container = document.createElement('div');
  container.style.cssText =
    'position:fixed;top:-9999px;left:-9999px;width:794px;background:#ffffff;';
  const clone = element.cloneNode(true);

  // Force all text/bg to safe hex values on the clone
  clone.style.background = '#ffffff';
  clone.style.color = '#111827';
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    // Sanitize oklch computed styles on every descendant
    sanitizeOklchColors(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      // Override any remaining oklch color parsing errors
      onclone: (clonedDoc) => {
        const allEls = clonedDoc.querySelectorAll('*');
        allEls.forEach((el) => {
          const style = el.style;
          // Strip css variables that could contain oklch
          Array.from(style).forEach((prop) => {
            const val = style.getPropertyValue(prop);
            if (val && val.includes('oklch')) {
              style.removeProperty(prop);
            }
          });
        });
      },
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;

    pdf.addImage(imgData, 'PNG', imgX, 0, imgWidth * ratio, imgHeight * ratio);

    // Multi-page support
    const totalPDFHeight = imgHeight * ratio;
    if (totalPDFHeight > pdfHeight) {
      let heightLeft = totalPDFHeight - pdfHeight;
      let position = -pdfHeight;
      while (heightLeft > 0) {
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, imgHeight * ratio);
        heightLeft -= pdfHeight;
        position -= pdfHeight;
      }
    }

    pdf.save(`Invoice-${invoiceNumber}.pdf`);
    return true;
  } catch (err) {
    console.error('PDF generation failed:', err);
    throw new Error('Failed to generate PDF: ' + err.message);
  } finally {
    // Always clean up the off-screen container
    document.body.removeChild(container);
  }
}
