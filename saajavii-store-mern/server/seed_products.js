import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  sizes: { type: [String], default: [] },
  isNewProduct: { type: Boolean, default: false },
  rank: { type: Number, default: 999 },
  stockCount: { type: Number, default: 5 }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

const productsData = [
  // =================== NECKLACES (10) ===================
  {
    name: 'Ruby Petal Floral Pendant',
    price: 349,
    description: 'Delicate floral pendant studded with ruby red stones and freshwater pearl accents on a fine gold thread chain.',
    category: 'Necklaces',
    image: '/images/products/necklace_1.png',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: true,
    rank: 1,
    stockCount: 12
  },
  {
    name: 'Emerald Kundan Floral Choker',
    price: 429,
    description: 'Stunning emerald green kundan centerpiece framed with micro seed pearls on a dainty golden link necklace.',
    category: 'Necklaces',
    image: '/images/products/necklace_2.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: true,
    rank: 2,
    stockCount: 15
  },
  {
    name: 'Crimson Drop Kundan Necklace',
    price: 389,
    description: 'Teardrop faceted ruby-red kundan stone adorned with delicate clusters of natural pearl droplets.',
    category: 'Necklaces',
    image: '/images/products/necklace_3.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: false,
    rank: 3,
    stockCount: 8
  },
  {
    name: 'Chandbali Turquoise Pearl Choker',
    price: 449,
    description: 'Miniature chandbali crescent pendant with turquoise cabochon center and delicate woven pearl collar chain.',
    category: 'Necklaces',
    image: '/images/products/necklace_4.jpg',
    sizes: ['16 in (Choker)'],
    isNewProduct: true,
    rank: 4,
    stockCount: 10
  },
  {
    name: 'Mayura Peacock Enamel Pendant',
    price: 399,
    description: 'Artisanal royal blue meenakari peacock motif with gold filigree wings and hanging seed pearl jhumki.',
    category: 'Necklaces',
    image: '/images/products/necklace_5.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: false,
    rank: 5,
    stockCount: 14
  },
  {
    name: 'Kolhapuri Floral Thushi Choker',
    price: 479,
    description: 'Traditional Maharashtrian floral motif gold thushi necklace with a ruby teardrop droplet and pearl trims.',
    category: 'Necklaces',
    image: '/images/products/necklace_6.jpg',
    sizes: ['Adjustable Dori'],
    isNewProduct: true,
    rank: 6,
    stockCount: 7
  },
  {
    name: 'Padma Lotus Zircon Pendant',
    price: 369,
    description: 'Dainty blooming lotus pendant paved with sparkling zircons and a central pink tourmaline crystal.',
    category: 'Necklaces',
    image: '/images/products/necklace_7.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: false,
    rank: 7,
    stockCount: 16
  },
  {
    name: 'Surya Sunburst Layered Pearl Chain',
    price: 419,
    description: 'Radiant celestial gold sun medallion on double layered dainty chains with uniform freshwater pearls.',
    category: 'Necklaces',
    image: '/images/products/necklace_8.jpg',
    sizes: ['Adjustable (16-20 in)'],
    isNewProduct: true,
    rank: 8,
    stockCount: 9
  },
  {
    name: 'Mini Saaj Ruby Ghungroo Pendant',
    price: 329,
    description: 'Traditional handcrafted Kolhapuri miniature pendant with ruby beads and soft golden chime ghungroos.',
    category: 'Necklaces',
    image: '/images/products/necklace_9.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: false,
    rank: 9,
    stockCount: 11
  },
  {
    name: 'Polki Diamond Solitaire Choker',
    price: 499,
    description: 'Antique octagonal polki diamond solitaire framed in vintage yellow gold filigree with pearl stations.',
    category: 'Necklaces',
    image: '/images/products/necklace_10.jpg',
    sizes: ['Adjustable (16-18 in)'],
    isNewProduct: true,
    rank: 10,
    stockCount: 6
  },

  // =================== EARCUFFS (10) ===================
  {
    name: 'Blush Floral Crystal Ear Climbers',
    price: 319,
    description: 'Handcrafted floral ear cuffs with blush pink crystals, kundan petals, and cascading pearl strands.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_1.png',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 11,
    stockCount: 15
  },
  {
    name: 'Royal Sapphire Filigree Jhumka Cuffs',
    price: 459,
    description: 'Intricate 22k gold plated filigree curved ear cuffs with sapphire blue gems and hanging mini jhumkas.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_2.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 12,
    stockCount: 10
  },
  {
    name: 'Emerald Vine Kundan Ear Wraps',
    price: 439,
    description: 'Elegant creeping vine ear climbers encrusted with uncut polki stones and raw emerald drop beads.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_3.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: false,
    rank: 13,
    stockCount: 8
  },
  {
    name: 'Rose Gold Blossom Pearl Cuffs',
    price: 379,
    description: 'Romantic rose-gold ear cuffs featuring enameled peach petals and bunched freshwater seed pearls.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_4.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 14,
    stockCount: 14
  },
  {
    name: 'Antique Peacock Feather Ear Cuffs',
    price: 299,
    description: 'Vintage brass peacock feather wing ear climbers finished with vibrant teal enamel and jingling bells.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_5.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: false,
    rank: 15,
    stockCount: 12
  },
  {
    name: 'Minimalist Pearl Arc Ear Climbers',
    price: 269,
    description: 'Contemporary sleek golden contour arcs lined with graduating pearls and micro-pavé zircons.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_6.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: false,
    rank: 16,
    stockCount: 18
  },
  {
    name: 'Golden Butterfly Filigree Ear Cuffs',
    price: 389,
    description: 'Fairytale butterfly ear wraps woven with intricate pearl beadwork and dangling faceted teardrop crystals.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_7.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 17,
    stockCount: 7
  },
  {
    name: 'Temple Ruby Triple Jhumka Cuffs',
    price: 489,
    description: 'Traditional temple jewelry ear climbers with floral ruby stones and triple tiered dangling jhumkas.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_8.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 18,
    stockCount: 9
  },
  {
    name: 'Laurel Diamond & Pearl Ear Vines',
    price: 359,
    description: 'Glistening American diamond marquise leaves hugging the ear contour with flowing pearl tassels.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_9.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: false,
    rank: 19,
    stockCount: 11
  },
  {
    name: 'Chandramukhi Kundan Crescent Cuffs',
    price: 419,
    description: 'Grand crescent moon ear cuffs embellished with glass kundan stones and cascading golden bead tassels.',
    category: 'Earcuffs',
    image: '/images/products/earcuff_10.jpg',
    sizes: ['Free Size (Pair)'],
    isNewProduct: true,
    rank: 20,
    stockCount: 6
  },

  // =================== EARRINGS (10) ===================
  {
    name: 'Mayur Pearl Halo Hook Earrings',
    price: 249,
    description: 'Handcrafted floral wire hook earrings with peacock eye center and radiant pearl halo ring.',
    category: 'Earrings',
    image: '/images/products/earring_1.png',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: false,
    rank: 21,
    stockCount: 20
  },
  {
    name: 'Ruby Floral Polki Cluster Dangles',
    price: 329,
    description: 'Ruby-pink center gemstone encircled by sparkling polki crystal petals and dangling freshwater pearl beads.',
    category: 'Earrings',
    image: '/images/products/earring_2.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: true,
    rank: 22,
    stockCount: 16
  },
  {
    name: 'Emerald Medallion Chaandbali Drops',
    price: 469,
    description: 'Royal circular filigree chaandbali earrings featuring a cushion-cut emerald surrounded by ruby pavé.',
    category: 'Earrings',
    image: '/images/products/earring_3.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: true,
    rank: 23,
    stockCount: 10
  },
  {
    name: 'Classic Golden Floral Jhumkis',
    price: 299,
    description: 'Timeless floral embossed stud tops with flared bell jhumkis finished with delicate seed pearl fringes.',
    category: 'Earrings',
    image: '/images/products/earring_4.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: false,
    rank: 24,
    stockCount: 25
  },
  {
    name: 'Turquoise Meenakari Teardrop Kundan',
    price: 379,
    description: 'Pastel turquoise blue meenakari patterned teardrop earrings with polki halo and baroque pearl drop.',
    category: 'Earrings',
    image: '/images/products/earring_5.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: true,
    rank: 25,
    stockCount: 13
  },
  {
    name: 'Solitaire Ruby Starflower Studs',
    price: 279,
    description: 'Dazzling starburst cluster earrings featuring white cubic zirconia petals with crimson ruby drop accents.',
    category: 'Earrings',
    image: '/images/products/earring_6.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: false,
    rank: 26,
    stockCount: 18
  },
  {
    name: 'Pink Enamel Lotus Bloom Earrings',
    price: 339,
    description: 'Soft pink shaded enamel lotus flower hook earrings adorned with pearl bud cluster tassels.',
    category: 'Earrings',
    image: '/images/products/earring_7.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: true,
    rank: 27,
    stockCount: 14
  },
  {
    name: 'Vintage Oxidised Filigree Chandbalis',
    price: 289,
    description: 'Intricately etched oxidised gold finish crescent chandbali earrings with delicate filigree lattice work.',
    category: 'Earrings',
    image: '/images/products/earring_8.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: false,
    rank: 28,
    stockCount: 12
  },
  {
    name: 'Geometric Polki Drop Studs',
    price: 319,
    description: 'Contemporary hexagonal polki studs framed in textured gold with a dangling natural ivory pearl.',
    category: 'Earrings',
    image: '/images/products/earring_9.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: false,
    rank: 29,
    stockCount: 15
  },
  {
    name: 'Royal Sapphire Pearl Drop Earrings',
    price: 369,
    description: 'Vivid sapphire blue crystal framed with micro pearls on vintage style shepherd ear hooks.',
    category: 'Earrings',
    image: '/images/products/earring_10.jpg',
    sizes: ['Standard Drop (Pair)'],
    isNewProduct: true,
    rank: 30,
    stockCount: 11
  },

  // =================== SETS (10) ===================
  {
    name: 'Peacock Kundan Mangalsutra Set',
    price: 499,
    description: 'Double layered black bead mangalsutra with grand peacock kundan centerpiece and matching peacock earrings.',
    category: 'Sets',
    image: '/images/products/set_1.png',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 31,
    stockCount: 10
  },
  {
    name: 'Navratna Feather Mangalsutra & Studs',
    price: 489,
    description: 'Ornate peacock wing pendant with emerald & ruby accents on double black bead chain with matching stud earrings.',
    category: 'Sets',
    image: '/images/products/set_2.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 32,
    stockCount: 8
  },
  {
    name: 'Chandra Floral Pearl Mangalsutra Set',
    price: 449,
    description: 'Traditional crescent floral pendant with woven pearl bunched collar, black bead chains, and matching floral studs.',
    category: 'Sets',
    image: '/images/products/set_3.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: false,
    rank: 33,
    stockCount: 12
  },
  {
    name: 'Padma Ruby Kundan Mangalsutra Set',
    price: 479,
    description: 'Intricate blooming lotus pendant studded with ruby kundan stones and accompanied by matching drop earrings.',
    category: 'Sets',
    image: '/images/products/set_4.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 34,
    stockCount: 9
  },
  {
    name: 'Kolhapuri Saaj Bridal Set',
    price: 499,
    description: 'Rich heritage Maharashtrian saaj design with leaves, beads, and pendant motifs paired with traditional ear studs.',
    category: 'Sets',
    image: '/images/products/set_5.jpg',
    sizes: ['Necklace 26 in + Earrings Pair'],
    isNewProduct: false,
    rank: 35,
    stockCount: 6
  },
  {
    name: 'Emerald Blossom Mangalsutra Set',
    price: 459,
    description: 'Dual black bead strands joined by a vibrant emerald blossom motif with dangling pearls and matching flower studs.',
    category: 'Sets',
    image: '/images/products/set_6.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 36,
    stockCount: 11
  },
  {
    name: 'Suhasini Solitaire Kundan Set',
    price: 399,
    description: 'Classic minimalist black bead mangalsutra with clean polki solitaire pendant and matching solitaire studs.',
    category: 'Sets',
    image: '/images/products/set_7.jpg',
    sizes: ['Necklace 20 in + Earrings Pair'],
    isNewProduct: false,
    rank: 37,
    stockCount: 14
  },
  {
    name: 'Meenakari Peacock Duo Set',
    price: 469,
    description: 'Vibrant green and blue meenakari peacock pendant on auspicious black bead chains with coordinating earrings.',
    category: 'Sets',
    image: '/images/products/set_8.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 38,
    stockCount: 7
  },
  {
    name: 'Aishwarya Antique Gold Choker Set',
    price: 499,
    description: 'Royal antique gold finish bridal choker set accented with ruby-red stones, pearl drops, and matching jhumkis.',
    category: 'Sets',
    image: '/images/products/set_9.jpg',
    sizes: ['Necklace Adjustable + Earrings Pair'],
    isNewProduct: false,
    rank: 39,
    stockCount: 8
  },
  {
    name: 'Vaidehi Temple Heritage Set',
    price: 489,
    description: 'Spiritual Lakshmi and peacock embossed pendant mangalsutra with antique finish and matching temple studs.',
    category: 'Sets',
    image: '/images/products/set_10.jpg',
    sizes: ['Necklace 24 in + Earrings Pair'],
    isNewProduct: true,
    rank: 40,
    stockCount: 10
  }
];

export async function seedProductsData(force = false) {
  try {
    const currentCount = await Product.countDocuments();
    if (!force && currentCount >= 40) {
      console.log(`🌿 Database already has ${currentCount} products. Skipping seeding.`);
      return { skipped: true, count: currentCount };
    }

    console.log(`🌸 Seeding catalog: clearing ${currentCount} old products and inserting ${productsData.length} handcrafted items...`);
    await Product.deleteMany({});
    const inserted = await Product.insertMany(productsData);
    console.log(`✨ Successfully seeded ${inserted.length} products!`);
    return { success: true, count: inserted.length };
  } catch (err) {
    console.error('Seeding error:', err);
    throw err;
  }
}

export { productsData };

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');
    await seedProductsData(true);
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed_products.js')) {
  seed();
}
