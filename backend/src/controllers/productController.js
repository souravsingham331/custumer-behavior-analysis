import db from '../config/db.js';
import mlService from '../services/mlServiceBridge.js';

export const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort, limit, page } = req.query;

    let products = db.table('products').find();

    if (category && category !== 'All') {
      products = products.filter(p => p.category && p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.tags && p.tags.toLowerCase().includes(q))
      );
    }

    if (minPrice) {
      products = products.filter(p => p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      products = products.filter(p => p.price <= parseFloat(maxPrice));
    }

    if (sort === 'price_asc') {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating_desc') {
      products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === 'newest') {
      products.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    const categories = ['All', ...new Set(db.table('products').find().map(p => p.category).filter(Boolean))];

    return res.json({
      success: true,
      count: products.length,
      categories,
      products
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = db.table('products').findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Fetch bundle recommendations from ML service
    let bundle = { frequently_bought_together: [], similar_products: [] };
    try {
      const bundleData = await mlService.getProductBundle(id, 4);
      if (bundleData) {
        bundle = bundleData;
      }
    } catch (e) {
      console.warn('ML bundle fetch error:', e.message);
    }

    return res.json({
      success: true,
      product,
      bundle
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, brand, price, description, stock = 50, rating = 4.5, image_url, tags } = req.body;

    if (!name || !category || !price) {
      return res.status(400).json({ success: false, message: 'Name, category, and price are required' });
    }

    const newProduct = db.table('products').insert({
      id: `prod_${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      brand: (brand || 'General').trim(),
      price: parseFloat(price),
      description: description || '',
      stock: parseInt(stock, 10),
      rating: parseFloat(rating),
      image_url: image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      tags: tags || `${category} ${brand || ''}`
    });

    // Retrain ML pipeline asynchronously
    retrainMLPipeline();

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.table('products').findById(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updated = db.table('products').updateById(id, {
      ...req.body,
      price: req.body.price !== undefined ? parseFloat(req.body.price) : existing.price,
      stock: req.body.stock !== undefined ? parseInt(req.body.stock, 10) : existing.stock,
      rating: req.body.rating !== undefined ? parseFloat(req.body.rating) : existing.rating
    });

    retrainMLPipeline();

    return res.json({
      success: true,
      message: 'Product updated successfully',
      product: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = db.table('products').deleteById(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    retrainMLPipeline();

    return res.json({
      success: true,
      message: 'Product deleted successfully',
      product: deleted
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

async function retrainMLPipeline() {
  try {
    const products = db.table('products').find();
    const orderItems = db.table('order_items').find();
    const orders = db.table('orders').find();

    const orderMap = {};
    orders.forEach(o => { orderMap[o.id] = o; });

    const transactions = orderItems.map(item => {
      const parentOrder = orderMap[item.order_id] || {};
      const prod = products.find(p => p.id === item.product_id) || {};
      return {
        customer_id: parentOrder.customer_id || 'unknown',
        product_id: item.product_id,
        product_name: prod.name || item.product_name || 'Item',
        category: prod.category || item.category || 'General',
        brand: prod.brand || 'Brand',
        quantity: item.quantity,
        price: item.price,
        order_id: item.order_id,
        order_date: parentOrder.order_date || new Date().toISOString().split('T')[0]
      };
    });

    await mlService.trainPipeline(products, transactions, orders);
  } catch (err) {
    console.warn('Background ML retrain notice:', err.message);
  }
}
