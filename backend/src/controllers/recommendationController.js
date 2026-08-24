import db from '../config/db.js';
import mlService from '../services/mlServiceBridge.js';

export const getRecommendations = async (req, res) => {
  try {
    const customerId = req.params.customerId || (req.user ? req.user.id : null);
    const { top_k = 8, category } = req.query;

    const userOrders = db.table('orders').find(o => String(o.customer_id) === String(customerId));
    const orderIds = userOrders.map(o => o.id);
    const userOrderItems = db.table('order_items').find(it => orderIds.includes(it.order_id));

    const userPurchases = userOrderItems.map(it => ({
      product_id: it.product_id,
      product_name: it.product_name,
      category: it.category,
      quantity: it.quantity,
      price: it.price
    }));

    let result = await mlService.getPersonalRecommendations(
      customerId,
      userPurchases,
      parseInt(top_k, 10)
    );

    // If result recommendations is empty (e.g. cold start or ML fallback)
    if (!result || !result.recommendations || result.recommendations.length === 0) {
      const popResult = await mlService.getPopularityRecommendations(category, parseInt(top_k, 10));
      if (popResult && popResult.popular_products && popResult.popular_products.length > 0) {
        result = {
          customer_id: customerId,
          recommendations: popResult.popular_products.map(p => ({
            ...p,
            product_id: p.id,
            product_name: p.name,
            score: p.popularity_score || 0.9,
            recommendation_type: 'popularity_cold_start',
            explanation: `Top-rated bestseller in ${p.category || 'our store'}.`
          })),
          weights_used: { popularity: 1.0 },
          count: popResult.popular_products.length
        };
      } else {
        // Local fallback from products table
        const prods = db.table('products').find().slice(0, parseInt(top_k, 10));
        result = {
          customer_id: customerId,
          recommendations: prods.map(p => ({
            ...p,
            product_id: p.id,
            product_name: p.name,
            score: 0.85,
            recommendation_type: 'popularity_cold_start',
            explanation: `Trending item with ${p.rating}★ customer rating.`
          })),
          count: prods.length
        };
      }
    }

    return res.json({
      success: true,
      ...result
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const generateRecommendations = async (req, res) => {
  try {
    const { customerId, weights, top_k = 8 } = req.body;

    const targetId = customerId || (req.user ? req.user.id : null);
    if (!targetId) {
      return res.status(400).json({ success: false, message: 'customerId is required' });
    }

    const userOrders = db.table('orders').find(o => String(o.customer_id) === String(targetId));
    const orderIds = userOrders.map(o => o.id);
    const userOrderItems = db.table('order_items').find(it => orderIds.includes(it.order_id));

    const userPurchases = userOrderItems.map(it => ({
      product_id: it.product_id,
      product_name: it.product_name,
      category: it.category,
      quantity: it.quantity,
      price: it.price
    }));

    const result = await mlService.getPersonalRecommendations(
      targetId,
      userPurchases,
      parseInt(top_k, 10),
      weights
    );

    return res.json({
      success: true,
      ...result
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPopularRecommendations = async (req, res) => {
  try {
    const { category, top_n = 8 } = req.query;
    const result = await mlService.getPopularityRecommendations(category, parseInt(top_n, 10));

    return res.json({
      success: true,
      popular_products: result.popular_products || []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
