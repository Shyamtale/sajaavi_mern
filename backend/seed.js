require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const mockProducts = [
  {
    name: "Red Floral Pendant",
    price: 3200,
    description: "A meticulously handcrafted pendant featuring delicate red floral artwork embedded in premium material. Perfect for adding a touch of romance and elegance to any outfit.",
    category: "Necklaces",
    image: "/images/image1.png",
    sizes: ["Gold Finish", "Gold Plated"],
    isNewProduct: true
  },
  {
    name: "Floral Pink Earcuff",
    price: 1499,
    description: "A stunning, modern earcuff adorned with pink floral motifs and intricate detailing. Designed to securely wrap around the ear without needing a piercing.",
    category: "Earcuffs",
    image: "/images/image2.png",
    sizes: ["Silver", "Standard"],
    isNewProduct: true
  },
  {
    name: "Peacock Earrings",
    price: 2450,
    description: "Elegant traditional earrings featuring a majestic peacock design. Complete with dangling pearls to create a timeless, regal aesthetic.",
    category: "Earrings",
    image: "/images/image3.png",
    sizes: ["Gold Finish"],
    isNewProduct: false
  },
  {
    name: "Mangalsutra Set",
    price: 5500,
    description: "A deeply meaningful and stunningly crafted mangalsutra set, complete with matching earrings. Features traditional black beads interwoven with gold accents.",
    category: "Sets",
    image: "/images/image4.png",
    sizes: ["Gold Plated", "Standard"],
    isNewProduct: false
  }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saajaviii')
  .then(async () => {
    console.log('MongoDB connected. Initiating Seed...');
    await Product.deleteMany({});
    console.log('Cleared existing products.');
    await Product.insertMany(mockProducts);
    console.log('Inserted fresh Saajaviii products from legacy data.js!');
    process.exit();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
