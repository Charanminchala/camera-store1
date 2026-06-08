// Payment controller - supports Stripe, Razorpay, and Mock payment
const createPaymentIntent = async (req, res) => {
  const { amount, currency = 'inr' } = req.body;
  if (!amount) return res.status(400).json({ success: false, message: 'Amount required' });

  if (process.env.STRIPE_SECRET_KEY) {
    try {
      const Stripe = require('stripe');
      const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency,
        metadata: { userId: req.user._id.toString() },
      });
      return res.json({ success: true, clientSecret: paymentIntent.client_secret, provider: 'stripe' });
    } catch (err) {
      console.error('Stripe error:', err.message);
    }
  }

  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    try {
      const Razorpay = require('razorpay');
      const instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await instance.orders.create({ amount: Math.round(amount * 100), currency: 'INR' });
      return res.json({
        success: true,
        orderId: order.id,
        key: process.env.RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        provider: 'razorpay',
      });
    } catch (err) {
      console.error('Razorpay error:', err.message);
    }
  }

  // Mock payment
  const mockPaymentId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  res.json({
    success: true,
    paymentId: mockPaymentId,
    provider: 'mock',
    message: 'Mock payment mode - no real charge',
  });
};

// @POST /api/payment/verify
const verifyPayment = async (req, res) => {
  const { paymentId, provider } = req.body;
  // In production, verify signature with Razorpay/Stripe
  res.json({ success: true, verified: true, paymentId, provider });
};

module.exports = { createPaymentIntent, verifyPayment };
