import fs from 'fs';
import path from 'path';
import { nodes } from '../lib/graph';
import {
  buildCampusSignageDirectory,
  buildPrintablePosterSvg,
  generateQrSvg,
  getAppBaseUrl,
  normalizeBaseUrl,
} from '../lib/qr-generator';

async function main() {
  const postersDir = path.join(process.cwd(), 'public', 'qr-posters');
  fs.mkdirSync(postersDir, { recursive: true });

  const cliDomain = process.argv[2];
  const baseUrl = cliDomain ? normalizeBaseUrl(cliDomain) : getAppBaseUrl();
  const directory = buildCampusSignageDirectory(nodes, baseUrl);

  const posterFiles: Array<{ nodeId: string; name: string; floor: number; file: string }> = [];

  for (const item of directory) {
    const filenameSafe = item.nodeId.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const qrSvg = generateQrSvg(item.url, { errorCorrectionLevel: 'M', margin: 4 });
    const posterSvg = buildPrintablePosterSvg(item, qrSvg);
    const posterFilename = `${filenameSafe}-poster.svg`;
    fs.writeFileSync(path.join(postersDir, posterFilename), posterSvg, 'utf8');
    posterFiles.push({
      nodeId: item.nodeId,
      name: item.name,
      floor: item.floor,
      file: posterFilename,
    });
  }

  const cardsHtml = posterFiles
    .map(
      (p) => `
      <div class="poster-card">
        <img src="./${p.file}" alt="${p.name} (${p.nodeId}) QR Poster" />
      </div>`
    )
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SCET Mapp — All Printable QR Signage Posters</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
    }
    .toolbar {
      max-width: 1100px;
      margin: 0 auto 20px;
      padding: 14px 20px;
      background: #14213d;
      color: #fff;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .toolbar button {
      background: #2563eb;
      color: #fff;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    .grid {
      max-width: 1100px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }
    .poster-card {
      background: #fff;
      border-radius: 12px;
      padding: 6px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .poster-card img {
      width: 100%;
      height: auto;
      display: block;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .grid { gap: 10mm; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>SCET Mapp — Printable QR Signage Sheet (${posterFiles.length} Posters)</strong>
      <div style="font-size:12px;color:#cbd5e1;">Encoded URL: ${baseUrl}</div>
    </div>
    <button onclick="window.print()">Print All / Save PDF</button>
  </div>
  <div class="grid">
    ${cardsHtml}
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(postersDir, 'print-all.html'), html, 'utf8');
  console.log(`Generated ${posterFiles.length} branded QR posters + print-all.html in ./public/qr-posters/`);
}

main().catch((err) => {
  console.error('Failed to generate printable posters:', err);
  process.exit(1);
});
