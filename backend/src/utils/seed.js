/**
 * Database Seeder – Omi Bhaiya Ki Dukan
 * Run: npm run seed
 * This creates the admin user, store settings, and all categories.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const StoreSettings = require('../models/StoreSettings');

const groundFloorCategories = [
  {
    name: 'Sarees',
    slug: 'sarees',
    floor: 'ground',
    description: 'Elegant sarees for every occasion',
    sortOrder: 1,
    isFeatured: true,
    subcategories: [
      { name: 'Daily Wear Sarees', slug: 'daily-wear-sarees', sortOrder: 1 },
      { name: 'Regular Sarees', slug: 'regular-sarees', sortOrder: 2 },
      { name: 'Sarees Under ₹499', slug: 'sarees-under-499', sortOrder: 3 },
      { name: 'Sarees ₹500–₹999', slug: 'sarees-500-999', sortOrder: 4 },
      { name: 'Sarees ₹1000–₹1999', slug: 'sarees-1000-1999', sortOrder: 5 },
      { name: 'Premium Sarees', slug: 'premium-sarees', sortOrder: 6 },
      { name: 'Designer Sarees', slug: 'designer-sarees', sortOrder: 7 },
      { name: 'Silk Sarees', slug: 'silk-sarees', sortOrder: 8 },
      { name: 'Cotton Sarees', slug: 'cotton-sarees', sortOrder: 9 },
      { name: 'Party Wear Sarees', slug: 'party-wear-sarees', sortOrder: 10 },
      { name: 'Wedding Sarees', slug: 'wedding-sarees', sortOrder: 11 },
      { name: 'Bridal Sarees', slug: 'bridal-sarees', sortOrder: 12 },
    ],
  },
  {
    name: 'Lehengas',
    slug: 'lehengas',
    floor: 'ground',
    description: 'Beautiful lehengas for every celebration',
    sortOrder: 2,
    isFeatured: true,
    subcategories: [
      { name: 'Regular Lehengas', slug: 'regular-lehengas', sortOrder: 1 },
      { name: 'Party Wear Lehengas', slug: 'party-wear-lehengas', sortOrder: 2 },
      { name: 'Bridal Lehengas', slug: 'bridal-lehengas', sortOrder: 3 },
      { name: 'Designer Lehengas', slug: 'designer-lehengas', sortOrder: 4 },
      { name: 'Engagement Lehengas', slug: 'engagement-lehengas', sortOrder: 5 },
      { name: 'Wedding Lehengas', slug: 'wedding-lehengas', sortOrder: 6 },
    ],
  },
  { name: 'Dress Materials', slug: 'dress-materials', floor: 'ground', sortOrder: 3,
    subcategories: [
      { name: 'Cotton Dress Material', slug: 'cotton-dress-material', sortOrder: 1 },
      { name: 'Silk Dress Material', slug: 'silk-dress-material', sortOrder: 2 },
      { name: 'Suit Materials', slug: 'suit-materials', sortOrder: 3 },
    ]
  },
  { name: 'Dupattas', slug: 'dupattas', floor: 'ground', sortOrder: 4,
    subcategories: [
      { name: 'Cotton Dupattas', slug: 'cotton-dupattas', sortOrder: 1 },
      { name: 'Silk Dupattas', slug: 'silk-dupattas', sortOrder: 2 },
      { name: 'Designer Dupattas', slug: 'designer-dupattas', sortOrder: 3 },
    ]
  },
  { name: 'Petticoats', slug: 'petticoats', floor: 'ground', sortOrder: 5 },
  { name: 'Towels', slug: 'towels', floor: 'ground', sortOrder: 6 },
  { name: 'Traditional Clothing', slug: 'traditional-clothing', floor: 'ground', sortOrder: 7 },
];

const firstFloorCategories = [
  {
    name: "Women's Clothing",
    slug: 'womens-clothing',
    floor: 'first',
    sortOrder: 1,
    isFeatured: true,
    subcategories: [
      { name: 'Kurtis', slug: 'kurtis', sortOrder: 1 },
      { name: 'Kurta Sets', slug: 'kurta-sets', sortOrder: 2 },
      { name: 'Salwar Suits', slug: 'salwar-suits', sortOrder: 3 },
      { name: 'Anarkali Suits', slug: 'anarkali-suits', sortOrder: 4 },
      { name: 'Frocks', slug: 'womens-frocks', sortOrder: 5 },
      { name: 'Gowns', slug: 'gowns', sortOrder: 6 },
      { name: "Women's Western Wear", slug: 'womens-western-wear', sortOrder: 7 },
      { name: 'Party Wear Dresses', slug: 'party-wear-dresses', sortOrder: 8 },
      { name: 'Festive Wear', slug: 'womens-festive-wear', sortOrder: 9 },
    ],
  },
  {
    name: "Men's Clothing",
    slug: 'mens-clothing',
    floor: 'first',
    sortOrder: 2,
    isFeatured: true,
    subcategories: [
      { name: 'Shirts', slug: 'shirts', sortOrder: 1 },
      { name: 'T-Shirts', slug: 't-shirts', sortOrder: 2 },
      { name: 'Trousers', slug: 'trousers', sortOrder: 3 },
      { name: 'Jeans', slug: 'jeans', sortOrder: 4 },
      { name: 'Kurtas', slug: 'kurtas', sortOrder: 5 },
      { name: 'Kurta Pajamas', slug: 'kurta-pajamas', sortOrder: 6 },
      { name: "Men's Traditional Wear", slug: 'mens-traditional-wear', sortOrder: 7 },
      { name: "Men's Party Wear", slug: 'mens-party-wear', sortOrder: 8 },
      { name: 'Casual Wear', slug: 'casual-wear', sortOrder: 9 },
    ],
  },
  {
    name: "Kids' Clothing",
    slug: 'kids-clothing',
    floor: 'first',
    sortOrder: 3,
    isFeatured: true,
    subcategories: [
      { name: "Girls' Dresses", slug: 'girls-dresses', sortOrder: 1 },
      { name: "Boys' Clothing", slug: 'boys-clothing', sortOrder: 2 },
      { name: "Kids' Frocks", slug: 'kids-frocks', sortOrder: 3 },
      { name: "Kids' Ethnic Wear", slug: 'kids-ethnic-wear', sortOrder: 4 },
      { name: 'Baby Clothing', slug: 'baby-clothing', sortOrder: 5 },
    ],
  },
];

async function seed() {
  await connectDB();

  console.log('🌱 Starting database seed...\n');

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@omibhaiyadukan.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2024Secure';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Omi Gupta (Admin)',
      email: adminEmail,
      phone: '+919140473977',
      password: adminPassword,
      role: 'admin',
      emailVerified: true,
    });
    console.log(`✅ Admin created: ${adminEmail}`);
  } else {
    console.log(`ℹ️  Admin already exists: ${adminEmail}`);
  }

  // Store settings
  const existingSettings = await StoreSettings.findOne();
  if (!existingSettings) {
    await StoreSettings.create({});
    console.log('✅ Store settings initialized.');
  } else {
    console.log('ℹ️  Store settings already exist.');
  }

  // Categories
  const allCategories = [...groundFloorCategories, ...firstFloorCategories];
  for (const cat of allCategories) {
    const existing = await Category.findOne({ slug: cat.slug });
    if (!existing) {
      await Category.create(cat);
      console.log(`✅ Category: ${cat.name}`);
    } else {
      console.log(`ℹ️  Category exists: ${cat.name}`);
    }
  }

  console.log('\n🎉 Seed complete!');
  console.log(`\n📋 Admin Login:`);
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}`);
  console.log(`\n⚠️  IMPORTANT: Change the admin password after first login!\n`);

  await mongoose.connection.close();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
