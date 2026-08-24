import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';

export const mlService = {
  async healthCheck() {
    try {
      const resp = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 3000 });
      return resp.data;
    } catch (err) {
      return { status: 'offline', error: err.message };
    }
  },

  async trainPipeline(products, transactions, orders = []) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/pipeline/train`, {
        products,
        transactions,
        orders
      }, { timeout: 20000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service train error:', err.message);
      return { status: 'error', message: err.message };
    }
  },

  async getPersonalRecommendations(customerId, userPurchases, topK = 8, weights = null) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/recommendations/personal`, {
        customer_id: String(customerId),
        user_purchases: userPurchases,
        top_k: topK,
        weights
      }, { timeout: 8000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service personal recs error:', err.message);
      return { customer_id: customerId, recommendations: [], count: 0 };
    }
  },

  async getProductBundle(productId, topN = 4) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/recommendations/product-bundle`, {
        product_id: String(productId),
        top_n: topN
      }, { timeout: 5000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service bundle error:', err.message);
      return { product_id: productId, frequently_bought_together: [], similar_products: [] };
    }
  },

  async getPopularityRecommendations(category = null, topN = 8) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/recommendations/popularity`, null, {
        params: { category, top_n: topN },
        timeout: 5000
      });
      return resp.data;
    } catch (err) {
      console.warn('ML Service popularity error:', err.message);
      return { popular_products: [], category };
    }
  },

  async getCustomerAnalytics(customerId, userOrders, userOrderItems, products, rfmData = null) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/analytics/customer`, {
        customer_id: String(customerId),
        user_orders: userOrders,
        user_order_items: userOrderItems,
        products,
        rfm_data: rfmData
      }, { timeout: 8000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service customer analytics error:', err.message);
      return null;
    }
  },

  async getRFMSegmentation(orders) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/analytics/rfm-all`, {
        orders
      }, { timeout: 10000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service RFM error:', err.message);
      return { customer_rfm_records: [], segment_summary: { distribution: [], total_customers: 0 } };
    }
  },

  async getModelEvaluation(k = 5) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/analytics/evaluate-models`, null, {
        params: { k },
        timeout: 10000
      });
      return resp.data;
    } catch (err) {
      console.warn('ML Service evaluation error:', err.message);
      return null;
    }
  },

  async getAICustomerInsight(customerData, purchaseHistory, rfmData, categories, products, recommendations) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/ai/customer-insight`, {
        customer_data: customerData,
        purchase_history: purchaseHistory,
        rfm_data: rfmData,
        categories,
        products,
        recommendations
      }, { timeout: 20000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service AI Customer Insight error:', err.message);
      return null;
    }
  },

  async getAIBusinessInsights(kpiMetrics, rfmSegments, topSellingProducts, modelPerformance) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/ai/business-insights`, {
        kpi_metrics: kpiMetrics,
        rfm_segments: rfmSegments,
        top_selling_products: topSellingProducts,
        model_performance: modelPerformance
      }, { timeout: 20000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service AI Business Insight error:', err.message);
      return null;
    }
  },

  async getAIChatResponse(query, customerProfile, recentPurchases, recommendations, availableProducts, isAdmin = false) {
    try {
      const resp = await axios.post(`${ML_SERVICE_URL}/ai/chat`, {
        query,
        customer_profile: customerProfile,
        recent_purchases: recentPurchases,
        recommendations,
        available_products: availableProducts,
        is_admin: isAdmin
      }, { timeout: 15000 });
      return resp.data;
    } catch (err) {
      console.warn('ML Service AI Chat error:', err.message);
      return { query, response: "I'm currently processing your request. Please try again in a moment.", timestamp: new Date().toISOString() };
    }
  }
};

export default mlService;
