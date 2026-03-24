export const products = [
  {
    id: 'prod-001',
    name: 'Red Floral Minimalist Necklace',
    price: 8500,
    category: 'Necklaces',
    isNew: true,
    image: '/images/image1.png',
    description: 'A delicate gold chain featuring a stunning ruby-red floral pendant flanked by minimalist pearls.',
    sizes: ['Gold Plated'] 
  },
  {
    id: 'prod-002',
    name: 'Floral Pink & Gold Earcuff',
    price: 11500,
    category: 'Earcuffs',
    isNew: true,
    image: '/images/image2.png',
    description: 'Breathtaking floral and droplet design featuring pink enamel and premium stonework. Finished with a delicate triple-chain pearl cascade.',
    sizes: ['Gold Finish']
  },
  {
    id: 'prod-003',
    name: 'Peacock Green Pearl Earrings',
    price: 4500,
    category: 'Earrings',
    isNew: true,
    image: '/images/image3.png',
    description: 'A stunning traditional earring showcasing a vibrant peacock green center encircled by premium faux pearls and intricate gold-toned detailing.',
    sizes: ['Standard']
  },
  {
    id: 'prod-004',
    name: 'Black Beaded Mangalsutra Set',
    price: 18500,
    category: 'Sets',
    isNew: false,
    image: '/images/image4.png',
    description: 'A traditional yet elegant dual-layered black beaded chain featuring a minimalist floral pendant, complete with matching earrings.',
    sizes: ['Gold Plated']
  },
  {
    id: 'prod-005',
    name: 'Kundan Inspired Choker Layer',
    price: 15500,
    category: 'Necklaces',
    isNew: false,
    image: '/images/prod_5.png',
    description: 'A close-up view of the intricate Kundan-style stonework and pearl detailing, ideal for pairing with traditional and contemporary outfits.',
    sizes: ['Gold Finish']
  },
  {
    id: 'prod-006',
    name: 'Red Droplet Minimal Earring',
    price: 2500,
    category: 'Earrings',
    isNew: true,
    image: '/images/prod_6.png',
    description: 'Striking red stone droplets flanked by elegant pearl clusters. A versatile and bold statement piece.',
    sizes: ['Gold Plated']
  }
];

export const getProductById = (id) => products.find((p) => p.id === id);
