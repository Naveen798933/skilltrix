const Razorpay = require('razorpay');

// Configuration
// If environment variables aren't strictly loaded yet, they will fail safely gracefully here
let instance;
try {
    if(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
    } else {
        console.warn("Razorpay keys missing from environment. Payment creation will fail.");
    }
} catch(err) {
    console.error("Failed to initialize Razorpay:", err);
}

/**
 * Creates an order in Razorpay
 * @param {number} amount - Amount in INR
 * @param {string} receiptId - Unique transaction receipt ID
 */
async function createOrder(amount, receiptId) {
    if (!instance) throw new Error("Razorpay not configured on the server.");
    
    const options = {
        amount: amount * 100, // Razorpay takes amount in paise (multiply by 100)
        currency: "INR",
        receipt: receiptId
    };

    try {
        const order = await instance.orders.create(options);
        return order;
    } catch (error) {
        throw new Error("Razorpay Order Creation Failed: " + error.message);
    }
}

/**
 * Validates the Razorpay webhook/payment success signature
 */
const crypto = require('crypto');

function verifyPaymentSignature(orderId, paymentId, signature) {
    if (!process.env.RAZORPAY_KEY_SECRET) throw new Error("Secret missing");

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(orderId + "|" + paymentId)
        .digest('hex');

    return expectedSignature === signature;
}

module.exports = {
    createOrder,
    verifyPaymentSignature
};
