/**
 * Product Seeder – Omi Bhaiya Ki Dukan
 * 60 products with real photos, prices from lowest to highest
 * Run: node src/utils/seedProducts.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Category = require('../models/Category');

// Real working Unsplash photo URLs for Indian clothing
const PHOTOS = {
  saree: [
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    'https://images.unsplash.com/photo-1594938298603-c8148c4b4e49?w=600&q=80',
    'https://images.unsplash.com/photo-1620065734534-5c247f193cb7?w=600&q=80',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
    'https://images.unsplash.com/photo-1546961342-ea5f62d4e2f8?w=600&q=80',
    'https://images.unsplash.com/photo-1591130901921-e49e1a7e9a6e?w=600&q=80',
    'https://images.unsplash.com/photo-1619603364919-a4e8d1f36a4f?w=600&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80',
  ],
  lehenga: [
    'https://images.unsplash.com/photo-1594938298603-c8148c4b4e49?w=600&q=80',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
    'https://images.unsplash.com/photo-1546961342-ea5f62d4e2f8?w=600&q=80',
    'https://images.unsplash.com/photo-1591130901921-e49e1a7e9a6e?w=600&q=80',
    'https://images.unsplash.com/photo-1619603364919-a4e8d1f36a4f?w=600&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80',
    'https://images.unsplash.com/photo-1620065734534-5c247f193cb7?w=600&q=80',
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80',
  ],
  kurti: [
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80',
    'https://images.unsplash.com/photo-1587467512961-120760940315?w=600&q=80',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',
    'https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?w=600&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80',
    'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80',
    'https://images.unsplash.com/photo-1602810319250-a663f0af2f75?w=600&q=80',
    'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&q=80',
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
  ],
  shirt: [
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80',
    'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80',
    'https://images.unsplash.com/photo-1602810319250-a663f0af2f75?w=600&q=80',
    'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=600&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80',
    'https://images.unsplash.com/photo-1619603364919-a4e8d1f36a4f?w=600&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80',
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
  ],
  kids: [
    'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600&q=80',
    'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=600&q=80',
    'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=600&q=80',
    'https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600&q=80',
    'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=600&q=80',
    'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600&q=80',
    'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=600&q=80',
    'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=600&q=80',
    'https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600&q=80',
    'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=600&q=80',
  ],
  fabric: [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    'https://images.unsplash.com/photo-1620065734534-5c247f193cb7?w=600&q=80',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    'https://images.unsplash.com/photo-1620065734534-5c247f193cb7?w=600&q=80',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    'https://images.unsplash.com/photo-1610189020017-343e4be88d41?w=600&q=80',
  ],
};

function photo(type, i) {
  const arr = PHOTOS[type] || PHOTOS.saree;
  return arr[i % arr.length];
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    + '-' + Date.now() + '-' + Math.floor(Math.random() * 9000 + 1000);
}

const DATA = {
  sarees: {
    catSlug: 'sarees', floor: 'ground', photoType: 'saree',
    items: [
      { name:'Plain Cotton Daily Wear Saree', price:249, mrp:399, fabric:'Cotton', colors:['White','Blue','Green'], occasion:['Daily Wear'], sub:'daily-wear-sarees', isNew:false, isBest:false },
      { name:'Printed Cotton Casual Saree', price:349, mrp:499, fabric:'Cotton', colors:['Pink','Yellow','Orange'], occasion:['Casual'], sub:'daily-wear-sarees', isNew:true },
      { name:'Cotton Tant Saree', price:449, mrp:599, fabric:'Cotton', colors:['Red','Blue'], occasion:['Daily Wear'], sub:'cotton-sarees', isBest:true },
      { name:'Georgette Party Wear Saree', price:599, mrp:899, fabric:'Georgette', colors:['Maroon','Navy','Black'], occasion:['Party'], sub:'party-wear-sarees', isTrend:true },
      { name:'Banarasi Silk Saree', price:899, mrp:1299, fabric:'Silk', colors:['Red','Gold','Green'], occasion:['Wedding','Festival'], sub:'silk-sarees', isBest:true },
      { name:'Chiffon Designer Saree', price:1199, mrp:1699, fabric:'Chiffon', colors:['Pink','Purple','Blue'], occasion:['Party','Festival'], sub:'designer-sarees', isNew:true },
      { name:'Kanjivaram Silk Saree', price:1499, mrp:2199, fabric:'Silk', colors:['Red','Green','Gold'], occasion:['Wedding'], sub:'wedding-sarees', isBest:true },
      { name:'Wedding Special Zari Saree', price:1999, mrp:2799, fabric:'Silk', colors:['Maroon','Red','Gold'], occasion:['Wedding'], sub:'wedding-sarees', isTrend:true },
      { name:'Premium Embroidered Bridal Saree', price:2999, mrp:4499, fabric:'Silk', colors:['Red','Maroon'], occasion:['Bridal','Wedding'], sub:'bridal-sarees', isFeat:true },
      { name:'Heavy Bridal Silk Saree with Blouse', price:4999, mrp:6999, fabric:'Pure Silk', colors:['Red','Gold'], occasion:['Bridal'], sub:'bridal-sarees', isFeat:true },
    ],
  },
  lehengas: {
    catSlug: 'lehengas', floor: 'ground', photoType: 'lehenga',
    items: [
      { name:'Simple Cotton Lehenga', price:499, mrp:699, fabric:'Cotton', colors:['Pink','Blue','Yellow'], sizes:['S','M','L','XL'], occasion:['Festival'], sub:'regular-lehengas' },
      { name:'Printed Lehenga Choli Set', price:799, mrp:1099, fabric:'Georgette', colors:['Pink','Orange','Green'], sizes:['S','M','L','XL'], occasion:['Festival'], sub:'regular-lehengas', isNew:true },
      { name:'Chaniya Choli Navratri Lehenga', price:999, mrp:1499, fabric:'Cotton', colors:['Red','Green','Blue'], sizes:['S','M','L','XL'], occasion:['Festival'], sub:'regular-lehengas', isBest:true },
      { name:'Semi-Stitched Party Lehenga', price:1299, mrp:1899, fabric:'Net', colors:['Pink','Purple','Blue'], sizes:['S','M','L','XL'], occasion:['Party'], sub:'party-wear-lehengas', isTrend:true },
      { name:'Embroidered Party Wear Lehenga', price:1799, mrp:2499, fabric:'Net', colors:['Maroon','Black','Royal Blue'], sizes:['S','M','L','XL'], occasion:['Party'], sub:'party-wear-lehengas', isFeat:true },
      { name:'Designer Floral Lehenga Set', price:2299, mrp:3299, fabric:'Georgette', colors:['Pink','Red','Orange'], sizes:['S','M','L','XL'], occasion:['Engagement'], sub:'engagement-lehengas', isNew:true },
      { name:'Zari Work Wedding Lehenga', price:2999, mrp:4499, fabric:'Silk', colors:['Red','Maroon','Gold'], sizes:['S','M','L','XL'], occasion:['Wedding'], sub:'wedding-lehengas', isBest:true },
      { name:'Heavy Embroidered Bridal Lehenga', price:4499, mrp:6499, fabric:'Velvet', colors:['Maroon','Red'], sizes:['S','M','L','XL'], occasion:['Bridal'], sub:'bridal-lehengas', isFeat:true },
      { name:'Designer Bridal Lehenga with Dupatta', price:6999, mrp:9999, fabric:'Pure Silk', colors:['Red','Gold'], sizes:['S','M','L','XL'], occasion:['Bridal'], sub:'bridal-lehengas', isFeat:true },
      { name:'Premium Kundan Bridal Lehenga Set', price:9999, mrp:14999, fabric:'Pure Silk', colors:['Red','Maroon'], sizes:['S','M','L','XL'], occasion:['Bridal'], sub:'bridal-lehengas', isFeat:true },
    ],
  },
  'dress-materials': {
    catSlug: 'dress-materials', floor: 'ground', photoType: 'fabric',
    items: [
      { name:'Plain Cotton Suit Material', price:199, mrp:299, fabric:'Cotton', colors:['White','Blue','Green'], occasion:['Daily Wear'], sub:'cotton-dress-material' },
      { name:'Printed Cotton Dress Material', price:299, mrp:449, fabric:'Cotton', colors:['Pink','Yellow','Orange'], occasion:['Casual'], sub:'cotton-dress-material', isNew:true },
      { name:'Lawn Cotton Suit Material', price:399, mrp:549, fabric:'Cotton', colors:['Mint','Lavender','Peach'], occasion:['Daily Wear'], sub:'cotton-dress-material', isBest:true },
      { name:'Georgette Dress Material', price:499, mrp:699, fabric:'Georgette', colors:['Pink','Blue','Green'], occasion:['Party'], sub:'suit-materials' },
      { name:'Chiffon Suit Material', price:599, mrp:849, fabric:'Chiffon', colors:['Peach','Pink','Blue'], occasion:['Party'], sub:'suit-materials', isTrend:true },
      { name:'Embroidered Cotton Suit Material', price:699, mrp:999, fabric:'Cotton', colors:['White','Pink','Blue'], occasion:['Festival'], sub:'cotton-dress-material', isNew:true },
      { name:'Silk Blend Suit Material', price:899, mrp:1299, fabric:'Silk Blend', colors:['Gold','Green','Red'], occasion:['Festival'], sub:'silk-dress-material', isBest:true },
      { name:'Banarasi Silk Dress Material', price:1199, mrp:1699, fabric:'Banarasi Silk', colors:['Red','Green','Gold'], occasion:['Wedding'], sub:'silk-dress-material', isFeat:true },
      { name:'Designer Embroidered Suit Material', price:1499, mrp:2199, fabric:'Net', colors:['Pink','Purple','Blue'], occasion:['Party'], sub:'suit-materials', isFeat:true },
      { name:'Heavy Zari Work Suit Material', price:1999, mrp:2999, fabric:'Silk', colors:['Maroon','Gold','Green'], occasion:['Wedding'], sub:'silk-dress-material', isFeat:true },
    ],
  },
  kurtis: {
    catSlug: 'womens-clothing', floor: 'first', photoType: 'kurti',
    items: [
      { name:'Basic Cotton Kurti', price:199, mrp:299, fabric:'Cotton', colors:['White','Blue','Pink'], sizes:['S','M','L','XL','XXL'], occasion:['Daily Wear'], sub:'kurtis' },
      { name:'Printed Casual Kurti', price:299, mrp:449, fabric:'Cotton', colors:['Pink','Yellow','Green'], sizes:['S','M','L','XL'], occasion:['Casual'], sub:'kurtis', isNew:true },
      { name:'Anarkali Style Kurti', price:399, mrp:599, fabric:'Rayon', colors:['Blue','Green','Orange'], sizes:['S','M','L','XL','XXL'], occasion:['Casual'], sub:'kurtis', isBest:true },
      { name:'Embroidered Cotton Kurti', price:499, mrp:749, fabric:'Cotton', colors:['White','Pink','Blue'], sizes:['S','M','L','XL'], occasion:['Office'], sub:'kurtis', isTrend:true },
      { name:'Rayon Straight Kurti with Pant', price:599, mrp:899, fabric:'Rayon', colors:['Navy','Maroon','Green'], sizes:['S','M','L','XL','XXL'], occasion:['Office'], sub:'kurta-sets', isBest:true },
      { name:'Silk Blend Festive Kurti', price:799, mrp:1199, fabric:'Silk Blend', colors:['Red','Gold','Maroon'], sizes:['S','M','L','XL'], occasion:['Festival'], sub:'kurtis', isNew:true },
      { name:'Designer Georgette Kurti', price:999, mrp:1499, fabric:'Georgette', colors:['Pink','Purple','Blue'], sizes:['S','M','L','XL'], occasion:['Party'], sub:'kurtis', isFeat:true },
      { name:'Palazzo Kurta Set', price:1199, mrp:1799, fabric:'Rayon', colors:['Blue','Pink','Green'], sizes:['S','M','L','XL','XXL'], occasion:['Casual'], sub:'kurta-sets', isTrend:true },
      { name:'Heavy Embroidered Party Kurti', price:1499, mrp:2199, fabric:'Net', colors:['Maroon','Pink','Blue'], sizes:['S','M','L','XL'], occasion:['Party'], sub:'kurtis', isFeat:true },
      { name:'Designer Anarkali Suit Set', price:1999, mrp:2999, fabric:'Silk', colors:['Red','Green','Pink'], sizes:['S','M','L','XL'], occasion:['Wedding'], sub:'anarkali-suits', isFeat:true },
    ],
  },
  'mens-clothing': {
    catSlug: 'mens-clothing', floor: 'first', photoType: 'shirt',
    items: [
      { name:'Plain Cotton T-Shirt', price:149, mrp:249, fabric:'Cotton', colors:['White','Black','Navy','Grey'], sizes:['S','M','L','XL','XXL'], occasion:['Casual'], sub:'t-shirts' },
      { name:'Printed Round Neck T-Shirt', price:249, mrp:399, fabric:'Cotton', colors:['Blue','Red','Green'], sizes:['S','M','L','XL','XXL'], occasion:['Casual'], sub:'t-shirts', isNew:true },
      { name:'Formal Cotton Shirt', price:349, mrp:549, fabric:'Cotton', colors:['White','Blue','Pink'], sizes:['S','M','L','XL','XXL'], occasion:['Office'], sub:'shirts', isBest:true },
      { name:'Casual Check Shirt', price:449, mrp:699, fabric:'Cotton', colors:['Blue','Red','Green'], sizes:['S','M','L','XL','XXL'], occasion:['Casual'], sub:'shirts', isTrend:true },
      { name:'Cotton Kurta', price:549, mrp:849, fabric:'Cotton', colors:['White','Blue','Cream'], sizes:['S','M','L','XL','XXL'], occasion:['Festival'], sub:'kurtas', isBest:true },
      { name:'Silk Blend Kurta', price:749, mrp:1099, fabric:'Silk Blend', colors:['Cream','Blue','Pink'], sizes:['S','M','L','XL','XXL'], occasion:['Festival'], sub:'kurtas', isNew:true },
      { name:'Formal Trouser', price:849, mrp:1299, fabric:'Polyester Blend', colors:['Black','Navy','Grey'], sizes:['28','30','32','34','36'], occasion:['Office'], sub:'trousers', isBest:true },
      { name:'Kurta Pajama Set', price:999, mrp:1499, fabric:'Cotton', colors:['White','Cream','Blue'], sizes:['S','M','L','XL','XXL'], occasion:['Wedding','Festival'], sub:'kurta-pajamas', isTrend:true },
      { name:'Designer Wedding Kurta', price:1499, mrp:2199, fabric:'Silk', colors:['Cream','Gold','Blue'], sizes:['S','M','L','XL','XXL'], occasion:['Wedding'], sub:'kurta-pajamas', isFeat:true },
      { name:'Sherwani Style Kurta Set', price:2499, mrp:3499, fabric:'Brocade', colors:['Maroon','Navy','Gold'], sizes:['S','M','L','XL','XXL'], occasion:['Wedding'], sub:'mens-party-wear', isFeat:true },
    ],
  },
  kids: {
    catSlug: 'kids-clothing', floor: 'first', photoType: 'kids',
    items: [
      { name:'Cotton Baby Frock', price:149, mrp:249, fabric:'Cotton', colors:['Pink','Yellow','Blue'], sizes:['0-6M','6-12M','1-2Y'], occasion:['Daily Wear'], sub:'baby-clothing' },
      { name:'Kids Cotton Frock', price:249, mrp:399, fabric:'Cotton', colors:['Pink','Red','Blue'], sizes:['1-2Y','2-3Y','3-4Y','4-5Y'], occasion:['Casual'], sub:'kids-frocks', isNew:true },
      { name:'Boys Cotton Shirt + Trouser Set', price:349, mrp:549, fabric:'Cotton', colors:['Blue','White','Red'], sizes:['1-2Y','2-3Y','3-4Y','4-5Y'], occasion:['Casual'], sub:'boys-clothing', isBest:true },
      { name:'Girls Party Frock', price:449, mrp:699, fabric:'Net', colors:['Pink','Purple','Blue'], sizes:['1-2Y','2-3Y','3-4Y','4-5Y'], occasion:['Party'], sub:'girls-dresses', isTrend:true },
      { name:'Kids Ethnic Kurta Pajama', price:549, mrp:849, fabric:'Cotton', colors:['White','Blue','Cream'], sizes:['1-2Y','2-3Y','3-4Y','4-5Y'], occasion:['Festival'], sub:'kids-ethnic-wear', isBest:true },
      { name:'Girls Lehenga Choli Set', price:699, mrp:999, fabric:'Georgette', colors:['Pink','Red','Blue'], sizes:['2-3Y','3-4Y','4-5Y','5-6Y'], occasion:['Festival'], sub:'girls-dresses', isNew:true },
      { name:'Boys Nehru Jacket Set', price:799, mrp:1199, fabric:'Silk Blend', colors:['Navy','Maroon','Green'], sizes:['2-3Y','3-4Y','4-5Y','5-6Y'], occasion:['Wedding'], sub:'kids-ethnic-wear', isTrend:true },
      { name:'Girls Designer Party Dress', price:999, mrp:1499, fabric:'Net', colors:['Pink','Purple','Blue'], sizes:['2-3Y','3-4Y','4-5Y','5-6Y'], occasion:['Party'], sub:'girls-dresses', isFeat:true },
      { name:'Kids Sherwani Set for Boys', price:1299, mrp:1999, fabric:'Brocade', colors:['Maroon','Navy','Gold'], sizes:['2-3Y','3-4Y','4-5Y','5-6Y'], occasion:['Wedding'], sub:'kids-ethnic-wear', isFeat:true },
      { name:'Girls Bridal Lehenga Set', price:1799, mrp:2699, fabric:'Silk', colors:['Red','Pink','Gold'], sizes:['3-4Y','4-5Y','5-6Y','6-7Y'], occasion:['Wedding'], sub:'girls-dresses', isFeat:true },
    ],
  },
};

async function seed() {
  await connectDB();
  console.log('\n🛍️  Seeding products...\n');

  const categories = await Category.find({});
  const catMap = {};
  categories.forEach(c => { catMap[c.slug] = c._id; });

  let created = 0;
  let skipped = 0;

  for (const [key, group] of Object.entries(DATA)) {
    const catId = catMap[group.catSlug];
    if (!catId) { console.log(`⚠️  Category not found: ${group.catSlug} — run: npm run seed first`); continue; }

    console.log(`📦 ${group.catSlug} (${group.floor} floor)`);

    for (let i = 0; i < group.items.length; i++) {
      const item = group.items[i];
      const exists = await Product.findOne({ name: item.name });
      if (exists) {
        // Update photo if missing
        if (!exists.thumbnail || exists.images?.length === 0) {
          const p1 = photo(group.photoType, i);
          const p2 = photo(group.photoType, i + 1);
          await Product.findByIdAndUpdate(exists._id, {
            thumbnail: p1, images: [p1, p2],
          });
          console.log(`  📸 Photo updated: ${item.name}`);
        } else {
          console.log(`  ℹ️  Exists: ${item.name}`);
        }
        skipped++;
        continue;
      }

      const p1 = photo(group.photoType, i);
      const p2 = photo(group.photoType, i + 1);

      await Product.create({
        name: item.name,
        slug: slug(item.name),
        description: `${item.name} — ${item.fabric} fabric. Available in ${item.colors.join(', ')}. Perfect for ${item.occasion.join(' and ')}. From ${group.floor === 'ground' ? 'Shri Shakti Vastralaya' : 'Arpit Gupta Parivar Collections'}, Jagatpur, UP.`,
        shortDescription: `${item.fabric} | ${item.occasion.join(', ')}`,
        sellingPrice: item.price,
        originalPrice: item.mrp,
        floor: group.floor,
        category: catId,
        subcategory: item.sub || '',
        fabric: item.fabric,
        occasion: item.occasion || [],
        colors: item.colors || [],
        sizes: item.sizes || [],
        stock: Math.floor(Math.random() * 40) + 15,
        images: [p1, p2],
        thumbnail: p1,
        isNewArrival: item.isNew || false,
        isBestseller: item.isBest || false,
        isTrending: item.isTrend || false,
        isSpecialOffer: false,
        isFeatured: item.isFeat || false,
        isActive: true,
        tags: [group.catSlug, item.fabric?.toLowerCase(), ...(item.occasion || []).map(o => o.toLowerCase())].filter(Boolean),
      });

      console.log(`  ✅ ${item.name} — ₹${item.price}`);
      created++;
    }
  }

  console.log(`\n🎉 Done! Created: ${created} | Updated: ${skipped}`);
  console.log('Open your app — products with photos will now appear!\n');
  await mongoose.connection.close();
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
