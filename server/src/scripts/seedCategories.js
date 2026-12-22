import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Category from '../models/Category.js';

const CATEGORIES = [
  { name: 'Burgers', slug: 'burgers', description: 'Smash & crispy gourmet burgers' },
  { name: 'Pizza', slug: 'pizza', description: 'Hand-stretched stone-baked pizzas' },
  { name: 'Broast', slug: 'broast', description: 'Crispy golden pressure-fried chicken' },
  { name: 'Fries', slug: 'fries', description: 'Classic & loaded cheese fries' },
  { name: 'Sandwiches', slug: 'sandwiches', description: 'Toasted club & grilled sandwiches' },
  { name: 'Wraps', slug: 'wraps', description: 'Smoky tikka & malai boti wraps' },
  { name: 'Snacks', slug: 'snacks', description: 'Wings, nuggets & quick bites' },
  { name: 'Drinks', slug: 'drinks', description: 'Chilled shakes, sodas & margaritas' },
  { name: 'Deals and Combos', slug: 'deals-and-combos', description: 'Value boxes for solo & family' },
];

const run = async () => {
  await mongoose.connect(env.mongoUri);
  for (const cat of CATEGORIES) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    console.log(`[SEED] Ready: ${cat.name}`);
  }
  await mongoose.disconnect();
  console.log('[SEED] All 9 Butt Foodies categories seeded!');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});