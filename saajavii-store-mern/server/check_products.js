import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  category: String,
  image: String,
  sizes: [String],
  isNewProduct: Boolean,
  rank: Number,
  stockCount: Number
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const products = await Product.find();
    console.log(`FOUND ${products.length} PRODUCTS IN MONGODB:`);
    products.forEach((p, i) => {
      console.log(`${i+1}. [${p.category}] ${p.name} - Image: "${p.image}"`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
