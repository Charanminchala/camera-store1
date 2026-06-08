const Product = require('../models/Product');

// Simple AI chatbot using OpenAI (falls back to rule-based if no API key)
const chatbot = async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) return res.status(400).json({ success: false, message: 'Message required' });

  if (process.env.OPENAI_API_KEY) {
    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const systemPrompt = `You are CameraBot, a helpful assistant for CameraStore - a premium camera equipment store. 
      You help customers with product recommendations, camera advice, photography tips, and order inquiries.
      Be concise, friendly, and knowledgeable about cameras, lenses, and photography.
      Available categories: cameras, lenses, accessories, tripods, bags, lighting, filters, memory cards.
      Brands: Canon, Nikon, Sony, Fujifilm, Panasonic, Olympus, Sigma, Tamron.`;
      const messages = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-6),
        { role: 'user', content: message },
      ];
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 300,
        temperature: 0.7,
      });
      return res.json({ success: true, reply: completion.choices[0].message.content });
    } catch (err) {
      console.error('OpenAI error:', err.message);
    }
  }

  // Rule-based fallback
  const lower = message.toLowerCase();
  let reply = "I'm CameraBot! I can help you with product recommendations, photography tips, and order questions. What would you like to know?";
  
  if (lower.includes('recommend') || lower.includes('best camera') || lower.includes('suggest')) {
    reply = "For beginners, I'd recommend the Canon EOS 200D or Nikon D3500 - both are excellent entry-level DSLRs. For professionals, the Sony A7 III or Canon EOS R5 are outstanding. What's your budget and photography style?";
  } else if (lower.includes('lens')) {
    reply = "Lens choice depends on what you shoot! For portraits, try a 50mm f/1.8 prime. For landscapes, a wide-angle 16-35mm works great. For wildlife, you'll want a 100-400mm telephoto. What do you shoot most?";
  } else if (lower.includes('price') || lower.includes('budget')) {
    reply = "We have cameras for every budget! Entry-level DSLRs from ₹25,000, mid-range mirrorless from ₹60,000, and professional bodies up to ₹5,00,000+. What's your budget range?";
  } else if (lower.includes('tripod')) {
    reply = "A good tripod is essential! Carbon fiber tripods are lighter but pricier. Aluminum ones are sturdy and affordable. Look for one that supports at least 1.5x your camera's weight.";
  } else if (lower.includes('mirrorless') || lower.includes('dslr')) {
    reply = "Mirrorless cameras are the modern choice - lighter, better video, and faster autofocus. DSLRs have better battery life and lens variety. For 2024, mirrorless is where the industry is heading!";
  } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    reply = "Hello! Welcome to CameraStore! I'm CameraBot, your photography assistant. Ask me about cameras, lenses, accessories, or photography tips!";
  } else if (lower.includes('shipping') || lower.includes('delivery')) {
    reply = "We offer free shipping on orders above ₹5,000! Standard delivery takes 3-5 business days. Express delivery is available for ₹299.";
  } else if (lower.includes('return') || lower.includes('warranty')) {
    reply = "We offer 30-day returns for unused products in original packaging. All products come with manufacturer warranty (1-2 years). Visit your profile to initiate a return.";
  }

  res.json({ success: true, reply });
};

// @POST /api/ai/recommendations
const getRecommendations = async (req, res) => {
  const { productId, userId, category, priceRange, tags = [] } = req.body;

  let query = { isActive: true };
  let baseProduct = null;

  if (productId) {
    baseProduct = await Product.findById(productId);
    if (baseProduct) {
      query = {
        isActive: true,
        _id: { $ne: productId },
        $or: [
          { category: baseProduct.category },
          { brand: baseProduct.brand },
          { tags: { $in: baseProduct.tags } },
        ],
      };
    }
  } else if (category) {
    query.category = category;
  }

  if (priceRange) {
    const [min, max] = priceRange.split('-').map(Number);
    query.price = { $gte: min || 0, $lte: max || 999999 };
  }

  const products = await Product.aggregate([
    { $match: query },
    {
      $addFields: {
        score: {
          $add: [
            { $multiply: ['$rating', 10] },
            { $multiply: ['$numReviews', 0.5] },
            { $cond: ['$isFeatured', 20, 0] },
            { $cond: ['$isBestSeller', 15, 0] },
            { $cond: ['$isNew', 10, 0] },
          ],
        },
      },
    },
    { $sort: { score: -1 } },
    { $limit: 6 },
  ]);

  res.json({ success: true, recommendations: products });
};

module.exports = { chatbot, getRecommendations };
