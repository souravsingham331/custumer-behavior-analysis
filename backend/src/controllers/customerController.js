import db from '../config/db.js';
import mlService from '../services/mlServiceBridge.js';

export const getCustomerAnalytics = async (req, res) => {
  try {
    const customerId = req.params.id || req.user.id;

    const user = db.table('users').findById(customerId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const userOrders = db.table('orders').find(o => String(o.customer_id) === String(customerId));
    const orderIds = userOrders.map(o => o.id);
    const userOrderItems = db.table('order_items').find(it => orderIds.includes(it.order_id));
    const products = db.table('products').find();
    const allOrders = db.table('orders').find();

    // Get RFM data
    let rfmData = null;
    try {
      const rfmRes = await mlService.getRFMSegmentation(allOrders);
      if (rfmRes && rfmRes.customer_rfm_records) {
        rfmData = rfmRes.customer_rfm_records.find(r => String(r.customer_id) === String(customerId));
      }
    } catch (e) {
      console.warn('RFM fetch notice:', e.message);
    }

    // Get Profile Analytics from ML service
    let analytics = await mlService.getCustomerAnalytics(
      customerId,
      userOrders,
      userOrderItems,
      products,
      rfmData
    );

    if (!analytics) {
      // Fallback local calculations if ML service is warming up
      const totalSpent = userOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
      analytics = {
        customer_id: customerId,
        total_orders: userOrders.length,
        total_spent: Math.round(totalSpent * 100) / 100,
        average_order_value: userOrders.length ? Math.round((totalSpent / userOrders.length) * 100) / 100 : 0,
        top_categories: [],
        top_products: [],
        rfm_profile: {
          recency: 0,
          frequency: userOrders.length,
          monetary: Math.round(totalSpent * 100) / 100,
          segment: userOrders.length > 3 ? 'Frequent Buyer' : 'New Customer',
          rfm_score: '333',
          clv: Math.round(totalSpent * 1.5 * 100) / 100
        }
      };
    }

    return res.json({
      success: true,
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        created_at: user.created_at
      },
      analytics
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllCustomers = async (req, res) => {
  try {
    const customers = db.table('users').find(u => u.role === 'customer');
    const allOrders = db.table('orders').find();

    let rfmMap = {};
    try {
      const rfmRes = await mlService.getRFMSegmentation(allOrders);
      if (rfmRes && rfmRes.customer_rfm_records) {
        rfmRes.customer_rfm_records.forEach(r => {
          rfmMap[String(r.customer_id)] = r;
        });
      }
    } catch (e) {
      console.warn('RFM map notice:', e.message);
    }

    const customerList = customers.map(cust => {
      const custOrders = allOrders.filter(o => String(o.customer_id) === String(cust.id));
      const totalSpent = custOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
      const rfm = rfmMap[String(cust.id)] || {};

      return {
        id: cust.id,
        name: cust.name,
        email: cust.email,
        avatar: cust.avatar,
        created_at: cust.created_at,
        total_orders: custOrders.length,
        total_spent: Math.round(totalSpent * 100) / 100,
        recency_days: rfm.recency !== undefined ? rfm.recency : 0,
        rfm_score: rfm.rfm_composite || '111',
        customer_segment: rfm.customer_segment || (custOrders.length === 0 ? 'New Customer' : 'Active Buyer'),
        clv: rfm.customer_lifetime_value || Math.round(totalSpent * 1.5 * 100) / 100
      };
    });

    return res.json({
      success: true,
      count: customerList.length,
      customers: customerList
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
