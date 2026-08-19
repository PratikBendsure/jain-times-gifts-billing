// src/services/whatsapp/whatsappService.js

export function buildWhatsAppMessage(invoice, settings) {
  const shopName = settings?.shopName || 'JAIN TIMES & GIFTS';
  const currency = settings?.currency || '₹';
  const { customerName, invoiceNumber, grandTotal, paymentMethod, items } = invoice;

  const itemLines = items
    .map((item) => `  • ${item.name} x${item.quantity} = ${currency}${item.total.toFixed(2)}`)
    .join('\n');

  const message = `Hello ${customerName || 'Customer'},

Thank you for shopping at *${shopName}*! 🎁

*Invoice Details:*
━━━━━━━━━━━━━━━
📄 Invoice No: *${invoiceNumber}*
📅 Date: ${new Date(invoice.date).toLocaleDateString('en-IN')}

*Items Purchased:*
${itemLines}

━━━━━━━━━━━━━━━
💰 *Total Amount: ${currency}${grandTotal.toFixed(2)}*
💳 Payment: ${paymentMethod}
━━━━━━━━━━━━━━━

Thank you for shopping with us! 🙏
*Visit Again Soon!* 😊

_${shopName}_
📞 ${settings?.phone || ''}`;

  return message;
}

export function openWhatsApp(mobile, message) {
  const cleanMobile = mobile ? mobile.replace(/[\s\-()]/g, '') : '';
  const encoded = encodeURIComponent(message);

  // For WhatsApp Business: wa.me/{country_code}{number}
  const number = cleanMobile.startsWith('+') ? cleanMobile.slice(1) : `91${cleanMobile}`;
  const url = `https://wa.me/${number}?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function shareViaWhatsApp(invoice, settings) {
  const message = buildWhatsAppMessage(invoice, settings);
  openWhatsApp(invoice.customerMobile, message);
}

// Future: WhatsApp Business Cloud API integration point
export async function sendWhatsAppViaAPI(mobile, message, apiConfig) {
  if (!apiConfig?.apiKey || !apiConfig?.phoneNumberId) {
    throw new Error('WhatsApp Business API not configured. Using wa.me link instead.');
  }
  // Placeholder for future WhatsApp Cloud API integration
  // POST to https://graph.facebook.com/v18.0/{phone-number-id}/messages
  throw new Error('WhatsApp Business API integration not yet configured.');
}
