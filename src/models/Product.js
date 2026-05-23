import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  sizes: { type: [String], default: [] }, // Represents Materials/Finishes
  isNewProduct: { type: Boolean, default: false },
  rank: { type: Number, default: 999 }, // Controls display ordering (1 = Top)
  stockCount: { type: Number, default: 5 } // Controls scarcity UI triggers
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
