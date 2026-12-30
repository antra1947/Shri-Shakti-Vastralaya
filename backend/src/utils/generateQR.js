/**
 * QR Code Generator – Omi Bhaiya Ki Dukan
 * 
 * This utility generates QR codes for the physical store
 * that link customers to the in-app review page.
 * 
 * HOW TO USE:
 * 1. Install: npm install qrcode
 * 2. Run: node src/utils/generateQR.js
 * 3. QR code images will be saved to /qrcodes/ folder
 * 
 * Print these QR codes and place them in your store.
 * Customers scan them to leave reviews.
 */

const APP_BASE_URL = process.env.APP_URL || 'http://localhost:3000';

const qrUrls = {
  store_ground: `${APP_BASE_URL}/review/store?floor=ground`,
  store_first: `${APP_BASE_URL}/review/store?floor=first`,
  store_both: `${APP_BASE_URL}/review/store`,
};

async function generate() {
  try {
    const QRCode = require('qrcode');
    const fs = require('fs');
    const path = require('path');

    const outputDir = path.join(__dirname, '../../qrcodes');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    for (const [name, url] of Object.entries(qrUrls)) {
      const filePath = path.join(outputDir, `${name}.png`);
      await QRCode.toFile(filePath, url, {
        width: 400,
        margin: 2,
        color: { dark: '#7B1D1D', light: '#FDF8F0' },
      });
      console.log(`✅ QR Code generated: ${filePath}`);
      console.log(`   URL: ${url}\n`);
    }

    console.log('🎉 All QR codes generated in /qrcodes/ folder.');
    console.log('Print them and place at your store for customer feedback!');
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') {
      console.log('Install qrcode package first: npm install qrcode');
    } else {
      console.error(err);
    }
  }
}

generate();
