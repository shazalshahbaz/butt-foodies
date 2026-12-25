import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/butt_foodies';

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const SEED_ITEMS = [
  // Burgers
  {
    name: 'Butt Crispy Zinger',
    category: 'Burgers',
    description: 'Crispy fried chicken thigh fillet with lettuce, cheese slice, and signature garlic mayo in a toasted bun.',
    regularPrice: 620,
    discountPrice: 550,
    featured: true,
    sizes: [
      { name: 'Single', price: 550 },
      { name: 'Double', price: 820 },
    ],
  },
  {
    name: 'Smoky Beef Smash Burger',
    category: 'Burgers',
    description: 'Double smashed beef patty, melted cheddar, caramelized onions, and smoky house sauce.',
    regularPrice: 790,
    featured: true,
  },
  // Pizza
  {
    name: 'Chicken Tikka Pizza',
    category: 'Pizza',
    description: 'Spiced chicken tikka, red onions, bell peppers, mozzarella, and rich tomato base.',
    regularPrice: 1250,
    discountPrice: 1090,
    featured: true,
    sizes: [
      { name: 'Small', price: 650 },
      { name: 'Medium', price: 1090 },
      { name: 'Large', price: 1550 },
    ],
  },
  {
    name: 'Crown Crust Special Pizza',
    category: 'Pizza',
    description: 'Cheesy crown crust filled with seekh kebab bites, olives, jalapenos, and mozzarella.',
    regularPrice: 1590,
    featured: true,
  },
  // Broast
  {
    name: 'Quarter Crispy Broast',
    category: 'Broast',
    description: 'Golden crispy fried chicken served with fries, garlic dip, and a warm bun.',
    regularPrice: 580,
    featured: false,
  },
  {
    name: 'Half Family Broast',
    category: 'Broast',
    description: '4 pieces of signature crispy broast with masala fries and 2 garlic dips.',
    regularPrice: 1120,
    discountPrice: 999,
    featured: true,
  },
  // Fries
  {
    name: 'Loaded Cheese Fries',
    category: 'Fries',
    description: 'Crispy crinkle fries loaded with melted cheddar, chicken chunks, jalapenos, and mayo.',
    regularPrice: 490,
    featured: true,
  },
  {
    name: 'Masala Crunch Fries',
    category: 'Fries',
    description: 'Golden potato fries tossed in tangy Butt Foodies chatpata masala.',
    regularPrice: 280,
    featured: false,
  },
  // Sandwiches
  {
    name: 'Club Supreme Sandwich',
    category: 'Sandwiches',
    description: 'Triple-layered toasted sandwich with grilled chicken, egg, cheese, and crisp veggies.',
    regularPrice: 590,
    featured: false,
  },
  {
    name: 'Grilled Malai Sandwich',
    category: 'Sandwiches',
    description: 'Creamy malai boti stuffed between buttery grilled bread slices.',
    regularPrice: 640,
    featured: false,
  },
  // Wraps
  {
    name: 'Crispy Zinger Wrap',
    category: 'Wraps',
    description: 'Crunchy zinger strips wrapped in warm tortilla with coleslaw and spicy garlic sauce.',
    regularPrice: 480,
    featured: false,
  },
  {
    name: 'Tikka Boti Paratha Roll',
    category: 'Wraps',
    description: 'Charcoal grilled chicken tikka wrapped in flaky paratha with mint chutney.',
    regularPrice: 390,
    featured: false,
  },
  // Snacks
  {
    name: 'Chicken Nuggets (9 pcs)',
    category: 'Snacks',
    description: 'Crispy golden chicken nuggets served with honey mustard and ketchup.',
    regularPrice: 450,
    featured: false,
  },
  {
    name: 'Hot Crispy Wings (8 pcs)',
    category: 'Snacks',
    description: 'Spicy marinated chicken wings fried crisp to perfection.',
    regularPrice: 520,
    featured: false,
  },
  // Drinks
  {
    name: 'Chilled Soft Drink (500ml)',
    category: 'Drinks',
    description: 'Refreshing ice-cold carbonated drink.',
    regularPrice: 120,
    featured: false,
  },
  {
    name: 'Mint Margarita',
    category: 'Drinks',
    description: 'Fresh mint, lemon, and crushed ice summer cooler.',
    regularPrice: 260,
    featured: false,
  },
  // Deals and Combos
  {
    name: 'Solo Zinger Combo',
    category: 'Deals and Combos',
    description: '1 Butt Crispy Zinger, 1 Regular Fries, and 1 Chilled Drink.',
    regularPrice: 890,
    discountPrice: 749,
    featured: true,
  },
  {
    name: 'Family Feast Deal',
    category: 'Deals and Combos',
    description: '1 Large Pizza, 4 Crispy Broast Pieces, 1 Loaded Fries, and 1.5L Drink.',
    regularPrice: 3290,
    discountPrice: 2799,
    featured: true,
  },
];

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const categories = await Category.find().lean();
  const catMap = new Map(categories.map((c) => [c.name.toLowerCase(), c._id]));

  let inserted = 0;
  let skipped = 0;

  for (const item of SEED_ITEMS) {
    const categoryId = catMap.get(item.category.toLowerCase());
    if (!categoryId) {
      console.log(`SKIP (category not found): ${item.name} -> ${item.category}`);
      skipped += 1;
      continue;
    }

    const slug = toSlug(item.name);
    const exists = await Product.findOne({ slug }).lean();
    if (exists) {
      skipped += 1;
      continue;
    }

    await Product.create({
      name: item.name,
      slug,
      description: item.description,
      category: categoryId,
      regularPrice: item.regularPrice,
      discountPrice: item.discountPrice ?? null,
      available: true,
      featured: Boolean(item.featured),
      sizes: item.sizes || [],
      images: [
        {
          url: `https://placehold.co/600x400/991b1b/ffffff?text=${encodeURIComponent(item.name)}`,
          publicId: '',
        },
      ],
    });
    inserted += 1;
  }

  console.log(`DONE! Inserted: ${inserted}, Skipped: ${skipped}`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});