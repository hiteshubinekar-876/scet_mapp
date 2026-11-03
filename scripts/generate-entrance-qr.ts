import fs from 'fs';
import path from 'path';
import {
  generateQrSvg,
  generateQrPngBuffer,
  decodeQrFromPngBuffer,
  generateEntranceQrUrl,
  getAppBaseUrl,
  normalizeBaseUrl,
  isLocalOrPrivateUrl,
} from '../lib/qr-generator';

async function main() {
  const publicDir = path.join(process.cwd(), 'public');
  fs.mkdirSync(publicDir, { recursive: true });

  const customProdUrl = process.argv[2] || process.env.NEXT_PUBLIC_APP_URL || 'https://campuspath.vercel.app';
  const prodBase = normalizeBaseUrl(customProdUrl);
  const localBase = getAppBaseUrl({ fallbackUrl: 'http://localhost:3000' });

  const urlLocal = generateEntranceQrUrl('GATE_MAIN', localBase);
  const urlProd = generateEntranceQrUrl('GATE_MAIN', prodBase);

  console.log(`====================================================`);
  console.log(` Generating Entrance QR Assets:`);
  console.log(` - Local Development URL: ${urlLocal}`);
  console.log(` - Production URL:        ${urlProd}`);
  console.log(`====================================================\n`);

  // 1. Generate Local / Configured Entrance QR
  const svgLocal = generateQrSvg(urlLocal, { errorCorrectionLevel: 'M', margin: 4 });
  fs.writeFileSync(path.join(publicDir, 'qr-entrance-gate.svg'), svgLocal);

  const pngLocal = await generateQrPngBuffer(urlLocal, {
    errorCorrectionLevel: 'M',
    margin: 4,
    width: 600,
  });
  fs.writeFileSync(path.join(publicDir, 'qr-entrance-gate.png'), pngLocal);

  // 2. Generate Production Entrance QR
  const svgProd = generateQrSvg(urlProd, { errorCorrectionLevel: 'M', margin: 4 });
  fs.writeFileSync(path.join(publicDir, 'qr-entrance-gate-prod.svg'), svgProd);

  const pngProd = await generateQrPngBuffer(urlProd, {
    errorCorrectionLevel: 'M',
    margin: 4,
    width: 600,
  });
  fs.writeFileSync(path.join(publicDir, 'qr-entrance-gate-prod.png'), pngProd);

  // 3. Verify decoding using actual QR decoder library (jsqr)
  const decodedLocal = await decodeQrFromPngBuffer(pngLocal);
  const decodedProd = await decodeQrFromPngBuffer(pngProd);

  console.log(`Verification with actual QR decoder (jsQR):`);
  if (decodedLocal?.data === urlLocal) {
    console.log(` ✓ PASS: qr-entrance-gate.png decodes to exact URL (${decodedLocal.data})`);
  } else {
    console.error(` ✗ FAIL: Local QR failed to decode! Decoded: ${decodedLocal?.data}`);
    process.exit(1);
  }

  if (decodedProd?.data === urlProd) {
    console.log(` ✓ PASS: qr-entrance-gate-prod.png decodes to exact URL (${decodedProd.data})`);
  } else {
    console.error(` ✗ FAIL: Production QR failed to decode! Decoded: ${decodedProd?.data}`);
    process.exit(1);
  }

  if (isLocalOrPrivateUrl(urlProd)) {
    console.warn(` ⚠ Warning: Production URL is currently a local/private host: ${urlProd}`);
  }

  console.log('\nAll entrance QR codes (SVG & 600x600 PNG) generated and verified in ./public/');
}

main().catch((err) => {
  console.error('Failed to generate entrance QR assets:', err);
  process.exit(1);
});
