import db from '../config/db.js';
import mlService from '../services/mlServiceBridge.js';

export const createOrder = async (req, res) => {
  try {
    const { items, discount_amount = 0, shipping_address } = req.body;
    const customer_id = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required to place an order' });
    }

    let calculatedTotal = 0;
    const orderItemsToInsert = [];
    const orderId = `ord_${Date.now()}`;
    const todayStr = new Date().toISOString().split('T')[0];

    for (const item of items) {
      const prod = db.table('products').findById(item.product_id);
      if (!prod) {
        return res.status(404).json({ success: false, message: `Product ID ${item.product_id} not found` });
      }

      const qty = Math.max(1, parseInt(item.quantity || 1, 10));
      const unitPrice = parseFloat(prod.price);
      calculatedTotal += unitPrice * qty;

      // Decrement stock
      const newStock = Math.max(0, (prod.stock || 10) - qty);
      db.table('products').updateById(prod.id, { stock: newStock });

      orderItemsToInsert.push({
        id: `item_${orderId}_${orderItemsToInsert.length + 1}`,
        order_id: orderId,
        product_id: prod.id,
        product_name: prod.name,
        category: prod.category,
        quantity: qty,
        price: unitPrice
      });
    }

    const finalTotal = Math.max(0, calculatedTotal - parseFloat(discount_amount || 0));

    const newOrder = db.table('orders').insert({
      id: orderId,
      customer_id: customer_id,
      total_amount: Math.round(finalTotal * 100) / 100,
      discount_amount: parseFloat(discount_amount || 0),
      payment_status: 'completed',
      status: 'confirmed',
      shipping_address: shipping_address || '123 Main Street, Tech City',
      order_date: todayStr
    });

    db.table('order_items').insertMany(orderItemsToInsert);

    // Retrain ML pipeline asynchronously to update user profile in real-time
    setTimeout(async () => {
      try {
        const products = db.table('products').find();
        const allItems = db.table('order_items').find();
        const allOrders = db.table('orders').find();
        const orderMap = {};
        allOrders.forEach(o => { orderMap[o.id] = o; });

        const transactions = allItems.map(it => {
          const po = orderMap[it.order_id] || {};
          const p = products.find(prod => prod.id === it.product_id) || {};
          return {
            customer_id: po.customer_id || 'unknown',
            product_id: it.product_id,
            product_name: p.name || it.product_name,
            category: p.category || it.category,
            brand: p.brand || 'Brand',
            quantity: it.quantity,
            price: it.price,
            order_id: it.order_id,
            order_date: po.order_date || todayStr
          };
        });

        await mlService.trainPipeline(products, transactions, allOrders);
      } catch (e) {
        console.warn('Post-checkout pipeline update notice:', e.message);
      }
    }, 100);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: newOrder,
      items: orderItemsToInsert
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const customer_id = req.user.id;
    const orders = db.table('orders').find(o => String(o.customer_id) === String(customer_id));
    orders.sort((a, b) => new Date(b.order_date || 0) - new Date(a.order_date || 0));

    const orderIds = orders.map(o => o.id);
    const allItems = db.table('order_items').find(item => orderIds.includes(item.order_id));

    const ordersWithItems = orders.map(order => ({
      ...order,
      items: allItems.filter(i => i.order_id === order.id)
    }));

    return res.json({
      success: true,
      count: ordersWithItems.length,
      orders: ordersWithItems
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const orders = db.table('orders').find(o => String(o.customer_id) === String(id));
    orders.sort((a, b) => new Date(b.order_date || 0) - new Date(a.order_date || 0));

    const orderIds = orders.map(o => o.id);
    const allItems = db.table('order_items').find(item => orderIds.includes(item.order_id));

    const ordersWithItems = orders.map(order => ({
      ...order,
      items: allItems.filter(i => i.order_id === order.id)
    }));

    return res.json({
      success: true,
      count: ordersWithItems.length,
      orders: ordersWithItems
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = db.table('orders').find();
    orders.sort((a, b) => new Date(b.order_date || 0) - new Date(a.order_date || 0));

    const users = db.table('users').find();
    const userMap = {};
    users.forEach(u => { userMap[u.id] = { name: u.name, email: u.email }; });

    const allItems = db.table('order_items').find();

    const enriched = orders.map(order => ({
      ...order,
      customer: userMap[order.customer_id] || { name: 'Customer', email: 'customer@demo.com' },
      items: allItems.filter(i => i.order_id === order.id)
    }));

    return res.json({
      success: true,
      count: enriched.length,
      orders: enriched
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
