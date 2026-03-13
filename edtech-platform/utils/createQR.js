const QRCode = require('qrcode');

/**
 * Generate QR code data URL from text (e.g., verification URL)
 */
const generateQRCode = async (data) => {
    try {
        const qrCodeDataUrl = await QRCode.toDataURL(data);
        return qrCodeDataUrl; // Returns a base64 string rep of the image
    } catch (err) {
        console.error('Error generating QR code', err);
        throw err;
    }
};

module.exports = generateQRCode;
