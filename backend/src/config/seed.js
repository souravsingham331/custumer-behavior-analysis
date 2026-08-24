import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import db from './db.js';
import mlService from '../services/mlServiceBridge.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const seedDatabase = async () => {
  console.log('--- Starting Database Seeding ---');

  // Clear existing tables
  db.table('users').clear();
  db.table('products').clear();
  db.table('orders').clear();
  db.table('order_items').clear();
  db.table('recommendations').clear();
  db.table('customer_analytics').clear();

  const salt = bcrypt.genSaltSync(10);
  const defaultPasswordHash = bcrypt.hashSync('password123', salt);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);

  // 1. Users
  const users = [
    { id: 'usr_admin', name: 'System Administrator', email: 'admin@demo.com', password_hash: adminPasswordHash, role: 'admin', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
    { id: 'usr_1', name: 'Alex Johnson', email: 'customer@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
    { id: 'usr_2', name: 'Sarah Miller', email: 'sarah@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    { id: 'usr_3', name: 'David Chen', email: 'david@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150' },
    { id: 'usr_4', name: 'Emily Davis', email: 'emily@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150' },
    { id: 'usr_5', name: 'Michael Brown', email: 'michael@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
    { id: 'usr_6', name: 'Jessica Taylor', email: 'jessica@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150' },
    { id: 'usr_7', name: 'Daniel Wilson', email: 'daniel@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
    { id: 'usr_8', name: 'Sophia Martinez', email: 'sophia@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' },
    { id: 'usr_9', name: 'James Anderson', email: 'james@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150' },
    { id: 'usr_10', name: 'Olivia White', email: 'olivia@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150' },
    { id: 'usr_11', name: 'Robert Harris', email: 'robert@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' },
    { id: 'usr_12', name: 'Emma Clark', email: 'emma@demo.com', password_hash: defaultPasswordHash, role: 'customer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }
  ];

  db.table('users').insertMany(users);
  console.log(`✓ Inserted ${users.length} users.`);

  // 2. Products
  const products = [
    {
      id: 'prod_1',
      name: 'Sony WH-1000XM5 Wireless Headphones',
      category: 'Electronics',
      brand: 'Sony',
      price: 349.99,
      stock: 45,
      rating: 4.9,
      description: 'Industry-leading noise cancelling wireless headphones with 30-hour battery life and crystal clear hands-free calling.',
      image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      tags: 'audio wireless bluetooth noise-cancelling premium headphones'
    },
    {
      id: 'prod_2',
      name: 'Logitech MX Master 3S Wireless Mouse',
      category: 'Electronics',
      brand: 'Logitech',
      price: 99.99,
      stock: 60,
      rating: 4.8,
      description: 'Ergonomic performance mouse with ultra-quiet clicks, 8K DPI track-on-glass sensor and MagSpeed scrolling.',
      image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500',
      tags: 'mouse ergonomic productivity office wireless'
    },
    {
      id: 'prod_3',
      name: 'Keychron K2 Mechanical Keyboard',
      category: 'Electronics',
      brand: 'Keychron',
      price: 89.99,
      stock: 35,
      rating: 4.7,
      description: 'Wireless Bluetooth compact mechanical keyboard with RGB backlighting, Mac/Windows compatibility and Gateron switches.',
      image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
      tags: 'keyboard mechanical rgb gaming wireless typing'
    },
    {
      id: 'prod_4',
      name: 'Anker 7-in-1 USB-C Multiport Hub',
      category: 'Electronics',
      brand: 'Anker',
      price: 49.99,
      stock: 80,
      rating: 4.6,
      description: 'USB-C hub with 4K HDMI, 100W Power Delivery, SD/microSD card reader, and high-speed USB 3.0 data ports.',
      image_url: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=500',
      tags: 'adapter hub usb-c accessory macbook dongle'
    },
    {
      id: 'prod_5',
      name: 'Ergonomic Aluminum Laptop Stand',
      category: 'Electronics',
      brand: 'Roost',
      price: 39.99,
      stock: 55,
      rating: 4.7,
      description: 'Height-adjustable foldable aluminum laptop riser for optimal desk ergonomics and improved cooling airflow.',
      image_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500',
      tags: 'stand laptop desk workspace ergonomic cooling'
    },
    {
      id: 'prod_6',
      name: 'Dell UltraSharp 27" 4K UHD Monitor',
      category: 'Electronics',
      brand: 'Dell',
      price: 529.99,
      stock: 20,
      rating: 4.9,
      description: 'Professional 4K IPS display with 99% sRGB, USB-C 90W power charging, and ultra-thin bezels for creators.',
      image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
      tags: 'monitor 4k display screen designer productivity'
    },
    {
      id: 'prod_7',
      name: 'Apple Watch Series 9 GPS 45mm',
      category: 'Electronics',
      brand: 'Apple',
      price: 399.00,
      stock: 28,
      rating: 4.8,
      description: 'Smartwatch with Always-On Retina display, S9 SiP chip, ECG, blood oxygen sensor, and fitness tracking.',
      image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500',
      tags: 'smartwatch fitness apple wearable health tracker'
    },
    {
      id: 'prod_8',
      name: 'Anker PowerCore 24K Portable Power Bank',
      category: 'Electronics',
      brand: 'Anker',
      price: 79.99,
      stock: 50,
      rating: 4.7,
      description: '24,000mAh external battery with 65W fast charging output, digital smart screen, and multi-device support.',
      image_url: 'https://images.unsplash.com/photo-1609592426815-e2f4165582f3?w=500',
      tags: 'charger powerbank battery portable travel anker'
    },
    {
      id: 'prod_9',
      name: 'Nike Air Zoom Pegasus 40 Running Shoes',
      category: 'Fashion',
      brand: 'Nike',
      price: 130.00,
      stock: 40,
      rating: 4.8,
      description: 'Responsive cushioned road running shoes engineered with breathable engineered mesh and dual Zoom Air units.',
      image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      tags: 'shoes sneakers running athletics footwear nike'
    },
    {
      id: 'prod_10',
      name: 'Levi\'s Men\'s Classic Denim Trucker Jacket',
      category: 'Fashion',
      brand: 'Levi\'s',
      price: 89.50,
      stock: 35,
      rating: 4.6,
      description: 'Timeless denim jacket tailored with 100% non-stretch cotton, button-flap chest pockets and side welt pockets.',
      image_url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500',
      tags: 'jacket denim outerwear fashion vintage levis'
    },
    {
      id: 'prod_11',
      name: 'Organic Cotton Everyday Crewneck Tee',
      category: 'Fashion',
      brand: 'Everlane',
      price: 30.00,
      stock: 120,
      rating: 4.5,
      description: 'Premium combed ring-spun organic cotton crewneck t-shirt with modern relaxed fit and pre-shrunk finish.',
      image_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500',
      tags: 'apparel shirt t-shirt cotton basic casual'
    },
    {
      id: 'prod_12',
      name: 'Ray-Ban Classic Wayfarer Polarized Sunglasses',
      category: 'Fashion',
      brand: 'Ray-Ban',
      price: 175.00,
      stock: 30,
      rating: 4.8,
      description: 'Iconic acetate sunglasses with polarized G-15 mineral glass lenses and 100% UV protection.',
      image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500',
      tags: 'sunglasses fashion eyewear rayban accessories polarized'
    },
    {
      id: 'prod_13',
      name: 'Bellroy Slim Leather Wallet RFID',
      category: 'Fashion',
      brand: 'Bellroy',
      price: 79.00,
      stock: 45,
      rating: 4.7,
      description: 'Ultra-slim premium environmentally certified leather bi-fold wallet holding up to 12 cards with RFID protection.',
      image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500',
      tags: 'wallet leather accessories everyday rfid slim'
    },
    {
      id: 'prod_14',
      name: 'Nomatic Travel Pack Water-Resistant Backpack',
      category: 'Fashion',
      brand: 'Nomatic',
      price: 249.99,
      stock: 25,
      rating: 4.9,
      description: 'Expandable 20L to 30L weatherproof travel and everyday laptop backpack with TSA-ready laptop compartment.',
      image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
      tags: 'backpack bag travel laptop luggage waterproof'
    },
    {
      id: 'prod_15',
      name: 'Herman Miller Aeron Ergonomic Chair',
      category: 'Home & Office',
      brand: 'Herman Miller',
      price: 995.00,
      stock: 12,
      rating: 4.9,
      description: 'The benchmark for ergonomic office seating with breathable Pellicle mesh, PostureFit SL sacral support.',
      image_url: 'https://images.unsplash.com/photo-1580481077195-c9902641031d?w=500',
      tags: 'chair office desk ergonomic luxury furniture'
    },
    {
      id: 'prod_16',
      name: 'Fellow Stagg EKG Electric Pour-Over Kettle',
      category: 'Home & Office',
      brand: 'Fellow',
      price: 165.00,
      stock: 35,
      rating: 4.8,
      description: 'Precision gooseneck electric kettle with variable temperature control, LCD display and 60-minute hold.',
      image_url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500',
      tags: 'coffee kettle kitchen appliances pour-over barista'
    },
    {
      id: 'prod_17',
      name: 'Hydro Flask 32 oz Wide Mouth Bottle',
      category: 'Home & Office',
      brand: 'Hydro Flask',
      price: 44.95,
      stock: 90,
      rating: 4.8,
      description: 'TempShield double-wall vacuum insulated stainless steel water bottle keeping drinks cold up to 24 hours.',
      image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
      tags: 'bottle water hydration stainless insulated outdoor'
    },
    {
      id: 'prod_18',
      name: 'Levoit Core 300 True HEPA Air Purifier',
      category: 'Home & Office',
      brand: 'Levoit',
      price: 99.99,
      stock: 40,
      rating: 4.7,
      description: 'Compact room air cleaner filtering 99.97% of airborne dust, smoke, pet dander and odors.',
      image_url: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=500',
      tags: 'air purifier home health clean appliance hepa'
    },
    {
      id: 'prod_19',
      name: 'Bowflex SelectTech 552 Adjustable Dumbbells',
      category: 'Fitness',
      brand: 'Bowflex',
      price: 429.00,
      stock: 18,
      rating: 4.9,
      description: 'Rapid dial-adjusting dumbbell set replacing 15 pairs of weights from 5 to 52.5 lbs per dumbbell.',
      image_url: 'https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=500',
      tags: 'fitness gym dumbbells weights strength workout'
    },
    {
      id: 'prod_20',
      name: 'Lululemon 5mm Reversible Yoga Mat',
      category: 'Fitness',
      brand: 'Lululemon',
      price: 88.00,
      stock: 50,
      rating: 4.8,
      description: 'High-grip natural rubber yoga mat with polyurethane top layer that absorbs sweat during intense sessions.',
      image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500',
      tags: 'yoga mat fitness workout pilates exercise'
    },
    {
      id: 'prod_21',
      name: 'Theragun Prime Deep Tissue Percussive Massager',
      category: 'Fitness',
      brand: 'Therabody',
      price: 299.00,
      stock: 22,
      rating: 4.8,
      description: 'Bluetooth-enabled smart percussive muscle therapy massage gun for recovery, pain relief and tension.',
      image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
      tags: 'massage recovery muscle wellness therapy fitness'
    },
    {
      id: 'prod_22',
      name: 'Atomic Habits by James Clear (Hardcover)',
      category: 'Books & Stationery',
      brand: 'Penguin',
      price: 18.99,
      stock: 150,
      rating: 4.9,
      description: 'An easy & proven way to build good habits and break bad ones. Over 15 million copies sold globally.',
      image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
      tags: 'book productivity self-help reading habits bestseller'
    },
    {
      id: 'prod_23',
      name: 'Leuchtturm1917 Medium A5 Dotted Notebook',
      category: 'Books & Stationery',
      brand: 'Leuchtturm1917',
      price: 24.50,
      stock: 85,
      rating: 4.8,
      description: 'Hardcover journal with 251 numbered pages, 80 gsm ink-proof paper, index, and gusseted back pocket.',
      image_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500',
      tags: 'journal notebook stationery paper bullet-journal writing'
    },
    {
      id: 'prod_24',
      name: 'Lamy 2000 Makrolon Fountain Pen (Medium)',
      category: 'Books & Stationery',
      brand: 'Lamy',
      price: 199.00,
      stock: 20,
      rating: 4.9,
      description: 'Iconic Bauhaus design piston-fill fountain pen with 14K platinum-plated gold nib and Makrolon fiberglass body.',
      image_url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500',
      tags: 'pen fountain-pen luxury stationery writing desk'
    }
  ];

  db.table('products').insertMany(products);
  console.log(`✓ Inserted ${products.length} catalog products.`);

  // 3. Realistic Order Generation
  // Patterns:
  // - usr_1 (Champion): Many orders across tech & office, high spend ($1500+)
  // - usr_2 (Tech enthusiast): Orders headphones, laptop stand, mouse, hub
  // - usr_3 (Fitness buff): Orders yoga mat, shoes, dumbbells, massager
  // - usr_4 (Frequent fashion): Orders jacket, shoes, wallet, tee
  // - usr_5 (Stationery reader): Orders books, notebooks, pens, coffee kettle
  // - usr_6 (Occasional buyer): 2 orders
  // - usr_7 (At-risk customer): Placed big orders 75 days ago, none recently
  // - usr_8 (New customer): 1 order 3 days ago

  const ordersData = [];
  const orderItemsData = [];
  const transactionsData = [];

  const addOrder = (orderId, customerId, daysAgo, items, discount = 0) => {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - daysAgo);
    const dateStr = orderDate.toISOString().split('T')[0];

    let total = 0;
    items.forEach((it, idx) => {
      const prod = products.find(p => p.id === it.productId);
      const price = prod ? prod.price : 50;
      const subtotal = price * it.quantity;
      total += subtotal;

      const orderItemId = `item_${orderId}_${idx + 1}`;
      orderItemsData.push({
        id: orderItemId,
        order_id: orderId,
        product_id: it.productId,
        product_name: prod ? prod.name : 'Item',
        category: prod ? prod.category : 'General',
        quantity: it.quantity,
        price: price
      });

      transactionsData.push({
        customer_id: customerId,
        product_id: it.productId,
        product_name: prod ? prod.name : 'Item',
        category: prod ? prod.category : 'General',
        brand: prod ? prod.brand : 'Brand',
        quantity: it.quantity,
        price: price,
        order_id: orderId,
        order_date: dateStr
      });
    });

    const finalAmount = Math.max(1, total - discount);
    ordersData.push({
      id: orderId,
      customer_id: customerId,
      total_amount: Math.round(finalAmount * 100) / 100,
      discount_amount: discount,
      payment_status: 'completed',
      status: 'delivered',
      order_date: dateStr
    });
  };

  // Alex (usr_1) - Champion
  addOrder('ord_101', 'usr_1', 80, [{ productId: 'prod_1', quantity: 1 }, { productId: 'prod_4', quantity: 1 }]);
  addOrder('ord_102', 'usr_1', 50, [{ productId: 'prod_2', quantity: 1 }, { productId: 'prod_3', quantity: 1 }, { productId: 'prod_5', quantity: 1 }]);
  addOrder('ord_103', 'usr_1', 25, [{ productId: 'prod_6', quantity: 1 }]);
  addOrder('ord_104', 'usr_1', 8, [{ productId: 'prod_7', quantity: 1 }, { productId: 'prod_8', quantity: 1 }], 20);

  // Sarah (usr_2) - Frequent Tech
  addOrder('ord_105', 'usr_2', 65, [{ productId: 'prod_1', quantity: 1 }, { productId: 'prod_8', quantity: 1 }]);
  addOrder('ord_106', 'usr_2', 40, [{ productId: 'prod_2', quantity: 1 }, { productId: 'prod_4', quantity: 1 }]);
  addOrder('ord_107', 'usr_2', 12, [{ productId: 'prod_5', quantity: 1 }, { productId: 'prod_3', quantity: 1 }]);

  // David (usr_3) - Fitness Enthusiast
  addOrder('ord_108', 'usr_3', 70, [{ productId: 'prod_9', quantity: 1 }, { productId: 'prod_17', quantity: 1 }]);
  addOrder('ord_109', 'usr_3', 35, [{ productId: 'prod_20', quantity: 1 }, { productId: 'prod_19', quantity: 1 }]);
  addOrder('ord_110', 'usr_3', 10, [{ productId: 'prod_21', quantity: 1 }]);

  // Emily (usr_4) - Fashion
  addOrder('ord_111', 'usr_4', 55, [{ productId: 'prod_9', quantity: 1 }, { productId: 'prod_11', quantity: 2 }]);
  addOrder('ord_112', 'usr_4', 30, [{ productId: 'prod_10', quantity: 1 }, { productId: 'prod_13', quantity: 1 }]);
  addOrder('ord_113', 'usr_4', 5, [{ productId: 'prod_12', quantity: 1 }, { productId: 'prod_14', quantity: 1 }]);

  // Michael (usr_5) - Books & Coffee
  addOrder('ord_114', 'usr_5', 60, [{ productId: 'prod_22', quantity: 1 }, { productId: 'prod_23', quantity: 1 }]);
  addOrder('ord_115', 'usr_5', 38, [{ productId: 'prod_16', quantity: 1 }, { productId: 'prod_24', quantity: 1 }]);
  addOrder('ord_116', 'usr_5', 14, [{ productId: 'prod_18', quantity: 1 }, { productId: 'prod_23', quantity: 2 }]);

  // Jessica (usr_6) - Occasional
  addOrder('ord_117', 'usr_6', 45, [{ productId: 'prod_11', quantity: 1 }, { productId: 'prod_17', quantity: 1 }]);
  addOrder('ord_118', 'usr_6', 15, [{ productId: 'prod_22', quantity: 1 }]);

  // Daniel (usr_7) - At-Risk Customer
  addOrder('ord_119', 'usr_7', 95, [{ productId: 'prod_15', quantity: 1 }]);
  addOrder('ord_120', 'usr_7', 80, [{ productId: 'prod_6', quantity: 1 }]);

  // Sophia (usr_8) - New Customer
  addOrder('ord_121', 'usr_8', 2, [{ productId: 'prod_1', quantity: 1 }, { productId: 'prod_4', quantity: 1 }]);

  // Additional transactions for peer collaborative filtering
  addOrder('ord_122', 'usr_9', 42, [{ productId: 'prod_1', quantity: 1 }, { productId: 'prod_2', quantity: 1 }, { productId: 'prod_4', quantity: 1 }]);
  addOrder('ord_123', 'usr_10', 28, [{ productId: 'prod_9', quantity: 1 }, { productId: 'prod_20', quantity: 1 }, { productId: 'prod_17', quantity: 1 }]);
  addOrder('ord_124', 'usr_11', 20, [{ productId: 'prod_16', quantity: 1 }, { productId: 'prod_22', quantity: 1 }, { productId: 'prod_23', quantity: 1 }]);
  addOrder('ord_125', 'usr_12', 16, [{ productId: 'prod_3', quantity: 1 }, { productId: 'prod_5', quantity: 1 }, { productId: 'prod_4', quantity: 1 }]);

  db.table('orders').insertMany(ordersData);
  db.table('order_items').insertMany(orderItemsData);
  console.log(`✓ Inserted ${ordersData.length} orders with ${orderItemsData.length} item line records.`);

  // 4. Save sample CSV file for CSV Upload feature in frontend
  const csvHeader = 'customer_id,product_id,product_name,category,brand,price,quantity,order_id,order_date\n';
  const csvRows = transactionsData.map(t =>
    `"${t.customer_id}","${t.product_id}","${t.product_name.replace(/"/g, '""')}","${t.category}","${t.brand}",${t.price},${t.quantity},"${t.order_id}","${t.order_date}"`
  ).join('\n');

  const csvDir = path.resolve(__dirname, '../../../data');
  if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true });
  }
  const csvPath = path.join(csvDir, 'sample_purchases.csv');
  fs.writeFileSync(csvPath, csvHeader + csvRows, 'utf-8');
  console.log(`✓ Generated sample purchase dataset at ${csvPath}`);

  // 5. Trigger ML Pipeline Training if Python service is live
  try {
    console.log('Sending seed dataset to ML service for initial model training...');
    const trainResult = await mlService.trainPipeline(products, transactionsData, ordersData);
    console.log('ML Service pipeline response:', trainResult.status);
  } catch (err) {
    console.log('ML Service training deferred (service will train upon first request).');
  }

  console.log('--- Database Seeding Completed Successfully! ---');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
}

export default seedDatabase;
