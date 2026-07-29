import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const userLogoPath = 'C:\\Users\\ricca\\.gemini\\antigravity\\brain\\eeaff741-3e1e-468c-b29e-4010a7d646a7\\.user_uploaded\\media__1785331129098.jpg';

async function processLogo() {
  const logoBuffer = fs.readFileSync(userLogoPath);

  // Copy PNG to src/assets and public
  await sharp(logoBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.resolve('src/assets/logo.png'));

  await sharp(logoBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.resolve('public/logo.png'));

  // PWA icons
  await sharp(logoBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.resolve('public/icons/icon-192.png'));

  await sharp(logoBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.resolve('public/icons/icon-512.png'));

  await sharp(logoBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.resolve('public/icons/apple-touch-icon.png'));

  await sharp(logoBuffer)
    .resize(64, 64)
    .png()
    .toFile(path.resolve('public/favicon.png'));

  console.log('Logo processed into all assets and PWA icons!');
}

processLogo().catch(console.error);
