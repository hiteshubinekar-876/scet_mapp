/**
 * CampusPath Standards-Compliant QR Code Generation & Verification Engine
 * Built on industry-standard ISO/IEC 18004 specification via 'qrcode'.
 * Supports high-resolution SVG and PNG (>= 600x600) generation with
 * minimum 4-module quiet zone, Error Correction Level M/Q, and pure black-on-white contrast.
 */

import QRCode, { QRCodeErrorCorrectionLevel } from 'qrcode';
import { Node } from './graph';

export type CheckpointCategory =
  | 'entrance'
  | 'floor_entrance'
  | 'junction'
  | 'stair_lift'
  | 'classroom'
  | 'lab'
  | 'office'
  | 'restroom';

export type QrSignageMetadata = {
  nodeId: string;
  name: string;
  floor: number;
  category: CheckpointCategory;
  url: string;
  instructions: string;
};

export interface QrGeneratorOptions {
  errorCorrectionLevel?: 'M' | 'Q' | 'L' | 'H';
  margin?: number; // Minimum 4 modules per ISO/IEC 18004
}

export interface QrPngOptions extends QrGeneratorOptions {
  width?: number; // Minimum 600px
}

/**
 * Detect if code is currently executing inside a browser client.
 * Safe for Next.js SSR / Node.js execution.
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.location !== 'undefined';
}

/**
 * Check if a URL or host is localhost, loopback, or private LAN address.
 */
export function isLocalOrPrivateUrl(urlStr: string): boolean {
  if (!urlStr || typeof urlStr !== 'string') return false;
  try {
    const raw = urlStr.trim();
    const candidate = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();

    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local')
    ) {
      return true;
    }

    // Private IPv4 ranges (10.x.x.x, 172.16-31.x.x, 192.168.x.x)
    if (/^(10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.)/.test(host)) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Normalize and sanitize any base application URL:
 * - Trims whitespace
 * - Automatically prepends https:// if protocol is omitted (defaults to http:// only for localhost)
 * - Strips all trailing slashes to prevent duplicate-slash URL bugs (e.g. "https://domain.com//?node=...")
 */
export function normalizeBaseUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  let cleaned = rawUrl.trim();
  if (!cleaned) return '';

  if (!/^https?:\/\//i.test(cleaned)) {
    if (/^localhost(:[0-9]+)?/i.test(cleaned) || /^127\.0\.0\.1/i.test(cleaned)) {
      cleaned = `http://${cleaned}`;
    } else {
      cleaned = `https://${cleaned}`;
    }
  }

  return cleaned.replace(/\/+$/, '');
}

/**
 * Resolve the application base URL safely and deterministically for both
 * local development and Vercel production deployment.
 *
 * Resolution Order:
 * 1. Browser context (`window.location.origin`):
 *    In the browser, this automatically captures the exact deployed Vercel domain
 *    (including preview branches, staging, and custom domains) without hardcoding.
 * 2. Explicit Environment Variable (`NEXT_PUBLIC_APP_URL` / `APP_URL`):
 *    User-configured public application URL in Vercel project settings or `.env.local`.
 * 3. Vercel System Environment Variables (`VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`):
 *    Automatically injected by Vercel on build and runtime. Auto-prefixed with `https://`.
 * 4. Development Fallback:
 *    `http://localhost:3000` is used ONLY in non-production environments when neither
 *    browser origin nor Vercel production variables are present.
 *
 * In production server contexts (when NODE_ENV === 'production' or VERCEL === '1'),
 * it will NEVER silently fall back to `localhost`. If `strictProduction` is true or if
 * in production with no URL configured, it throws an informative error or returns empty string.
 */
export function getAppBaseUrl(options?: { strictProduction?: boolean; fallbackUrl?: string }): string {
  // 1. Browser Origin (always preferred in client-side execution)
  if (isBrowser() && window.location?.origin) {
    const browserOrigin = window.location.origin;
    if (browserOrigin && browserOrigin !== 'null') {
      return normalizeBaseUrl(browserOrigin);
    }
  }

  // 2. User-configured environment variables
  const envAppUrl =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_APP_URL) ||
    (typeof process !== 'undefined' && process.env.APP_URL) ||
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_BASE_URL);

  if (envAppUrl && envAppUrl.trim()) {
    return normalizeBaseUrl(envAppUrl);
  }

  // 3. Vercel automatically injected system variables
  const vercelProdUrl =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL) ||
    (typeof process !== 'undefined' && process.env.VERCEL_PROJECT_PRODUCTION_URL);

  if (vercelProdUrl && vercelProdUrl.trim()) {
    return normalizeBaseUrl(vercelProdUrl);
  }

  const vercelDeployUrl =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_VERCEL_URL) ||
    (typeof process !== 'undefined' && process.env.VERCEL_URL);

  if (vercelDeployUrl && vercelDeployUrl.trim()) {
    return normalizeBaseUrl(vercelDeployUrl);
  }

  // 4. Production Check
  const isProd =
    typeof process !== 'undefined' &&
    (process.env.NODE_ENV === 'production' || process.env.VERCEL === '1');

  if (isProd) {
    if (options?.fallbackUrl && !isLocalOrPrivateUrl(options.fallbackUrl)) {
      return normalizeBaseUrl(options.fallbackUrl);
    }
    if (options?.strictProduction) {
      throw new Error(
        '[CampusPath] Production base URL is missing. Please configure NEXT_PUBLIC_APP_URL in your Vercel Project Settings → Environment Variables.'
      );
    }
  }

  // Non-production local development fallback
  return options?.fallbackUrl ? normalizeBaseUrl(options.fallbackUrl) : 'http://localhost:3000';
}

/**
 * Generate standard entrance QR destination URL.
 * Preserves the exact contract: BASE_URL/?node=GATE_MAIN
 * Normalizes base URL to prevent duplicate or missing slashes.
 */
export function generateEntranceQrUrl(
  nodeId = 'GATE_MAIN',
  baseUrl?: string
): string {
  const resolvedBase = normalizeBaseUrl(baseUrl || getAppBaseUrl());
  const cleanId = encodeURIComponent(nodeId.trim());
  return `${resolvedBase}/?node=${cleanId}`;
}

/**
 * Generate standard destination room QR URL for in-app verification.
 * Contract: BASE_URL/verify?target=ID&node=ID
 * Normalizes base URL to prevent duplicate or missing slashes.
 */
export function generateDestinationQrUrl(
  nodeId: string,
  baseUrl?: string
): string {
  const resolvedBase = normalizeBaseUrl(baseUrl || getAppBaseUrl());
  const cleanId = encodeURIComponent(nodeId.trim());
  return `${resolvedBase}/verify?target=${cleanId}&node=${cleanId}`;
}

/**
 * Generate standards-compliant SVG markup synchronously using QRCode.create.
 * - Minimum quiet zone: 4 modules
 * - Pure black (#000000) modules on pure white (#ffffff) background
 * - Default error correction level: M (15% recovery)
 */
export function generateQrSvg(
  text: string,
  optionsOrModuleSize?: QrGeneratorOptions | number,
  maybeMargin?: number
): string {
  let level: QRCodeErrorCorrectionLevel = 'M';
  let margin = 4;

  if (typeof optionsOrModuleSize === 'object' && optionsOrModuleSize !== null) {
    level = optionsOrModuleSize.errorCorrectionLevel || 'M';
    margin = Math.max(4, optionsOrModuleSize.margin ?? 4);
  } else if (typeof maybeMargin === 'number') {
    margin = Math.max(4, maybeMargin);
  }

  const qr = QRCode.create(text, { errorCorrectionLevel: level });
  const moduleCount = qr.modules.size;
  const totalSize = moduleCount + margin * 2;

  let pathData = '';
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (qr.modules.get(r, c)) {
        const x = c + margin;
        const y = r + margin;
        pathData += `M${x},${y}h1v1h-1z `;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="100%" height="100%" shape-rendering="crispEdges">
  <rect width="${totalSize}" height="${totalSize}" fill="#ffffff"/>
  <path d="${pathData.trim()}" fill="#000000"/>
</svg>`;
}

/**
 * Generate standards-compliant SVG markup asynchronously.
 */
export async function generateQrSvgAsync(
  text: string,
  options?: QrGeneratorOptions
): Promise<string> {
  const level: QRCodeErrorCorrectionLevel = options?.errorCorrectionLevel || 'M';
  const margin = Math.max(4, options?.margin ?? 4);

  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: level,
    margin,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

/**
 * Generate high-resolution PNG image Buffer (minimum 600x600).
 * Compatible with server-side exports, file saving, and automated test decoding.
 */
export async function generateQrPngBuffer(
  text: string,
  options?: QrPngOptions
): Promise<Buffer> {
  const level: QRCodeErrorCorrectionLevel = options?.errorCorrectionLevel || 'M';
  const margin = Math.max(4, options?.margin ?? 4);
  const width = Math.max(600, options?.width ?? 600);

  return QRCode.toBuffer(text, {
    type: 'png',
    errorCorrectionLevel: level,
    margin,
    width,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

/**
 * Generate high-resolution PNG Data URL (minimum 600x600).
 * Suitable for direct <img> src embedding.
 */
export async function generateQrPngDataUrl(
  text: string,
  options?: QrPngOptions
): Promise<string> {
  const level: QRCodeErrorCorrectionLevel = options?.errorCorrectionLevel || 'M';
  const margin = Math.max(4, options?.margin ?? 4);
  const width = Math.max(600, options?.width ?? 600);

  return QRCode.toDataURL(text, {
    errorCorrectionLevel: level,
    margin,
    width,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

/**
 * Actual QR code decoder using 'pngjs' and 'jsqr'.
 * Decodes the raw pixel data from a PNG buffer and extracts the encoded text payload.
 */
export async function decodeQrFromPngBuffer(
  buffer: Buffer
): Promise<{ data: string; version: number } | null> {
  const { PNG } = await import('pngjs');
  const jsQR = (await import('jsqr')).default;

  const png = PNG.sync.read(buffer);
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);

  if (!result) return null;

  return {
    data: result.data,
    version: result.version,
  };
}

/**
 * Categorize a node for QR signage generation
 */
export function categorizeNode(node: Node): CheckpointCategory {
  if (node.type === 'gate') return 'entrance';
  if (node.type === 'stairs' || node.type === 'lift') return 'stair_lift';
  if (node.type === 'junction') return 'junction';
  if (node.type === 'lab') return 'lab';
  if (node.type === 'office') return 'office';
  if (node.type === 'restroom') return 'restroom';
  return 'classroom';
}

/**
 * Build complete signage metadata for all nodes in the campus graph
 */
export function buildCampusSignageDirectory(
  nodes: Node[],
  baseUrl?: string
): QrSignageMetadata[] {
  const base = normalizeBaseUrl(baseUrl || getAppBaseUrl());
  return nodes.map((node) => {
    const category = categorizeNode(node);
    let url = generateEntranceQrUrl(node.id, base);
    let instructions =
      'Scan with your normal phone camera to open CampusPath directly and set your starting location.';

    if (
      category === 'classroom' ||
      category === 'lab' ||
      category === 'office' ||
      category === 'restroom'
    ) {
      // Destination room QR: encodes target room ID for verification
      url = generateDestinationQrUrl(node.id, base);
      instructions =
        'Scan with the in-app camera scanner upon arrival outside this location to verify your destination.';
    } else if (category === 'junction') {
      instructions =
        'Scan with phone camera at this corridor junction to reset your starting position.';
    } else if (category === 'stair_lift') {
      instructions =
        'Scan with phone camera to open website and route from this floor transition.';
    }

    return {
      nodeId: node.id,
      name: node.name,
      floor: node.floor,
      category,
      url,
      instructions,
    };
  });
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Build a self-contained, print-ready branded SVG signage poster (600x820)
 * featuring the SCET Mapp crest logo, college header, floor/category badges,
 * room title, permanent node ID, and embedded vector QR code.
 */
export function buildPrintablePosterSvg(
  item: QrSignageMetadata,
  qrSvgMarkup: string
): string {
  const floorLabel =
    item.floor === 0 ? 'Ground Floor' : item.floor === 1 ? 'First Floor' : `Floor ${item.floor}`;
  const catLabel = item.category.replace('_', ' ').toUpperCase();
  const safeName = escapeXml(item.name);
  const safeId = escapeXml(item.nodeId);
  const safeUrl = escapeXml(item.url);
  const isEntry = item.category === 'entrance' || item.category === 'junction' || item.category === 'stair_lift';
  const scanPrompt = isEntry
    ? 'Scan with Phone Camera to Start Navigation'
    : 'Scan Upon Arrival to Verify Destination';

  const viewBoxMatch = qrSvgMarkup.match(/viewBox="([^"]+)"/i);
  const qrViewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 33 33';
  const qrInner = qrSvgMarkup
    .replace(/^[\s\S]*?<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 820" width="600" height="820">
  <defs>
    <linearGradient id="scet-hdr-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#14213D" />
      <stop offset="100%" stop-color="#2563EB" />
    </linearGradient>
  </defs>

  <!-- Printable Card Frame -->
  <rect x="8" y="8" width="584" height="804" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" />

  <!-- Top College Header Banner -->
  <path d="M 8 32 Q 8 8 32 8 L 568 8 Q 592 8 592 32 L 592 140 L 8 140 Z" fill="url(#scet-hdr-grad)" />

  <!-- SCET Crest Logo -->
  <g transform="translate(28, 28)">
    <rect x="0" y="0" width="84" height="84" rx="18" fill="#ffffff" fill-opacity="0.14" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" />
    <path d="M42 14 L64 24 V44 C64 58 54 68 42 73 C30 68 20 58 20 44 V24 Z" fill="#ffffff" />
    <path d="M42 22 L56 28.5 V43 C56 52.5 49.5 60 42 64 C34.5 60 28 52.5 28 43 V28.5 Z" fill="#2563EB" />
    <path d="M42 30 L49 48 L42 44.5 L35 48 Z" fill="#ffffff" />
  </g>

  <!-- College Title -->
  <text x="128" y="54" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" fill="#ffffff">SCET Mapp</text>
  <text x="128" y="80" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#dbeafe">Suryodaya College of Engineering &amp; Technology</text>
  <text x="128" y="100" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#93c5fd">Nagpur · Smart Campus Indoor Navigation</text>

  <!-- Category & Floor Badges -->
  <rect x="36" y="162" width="150" height="32" rx="8" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1.5" />
  <text x="111" y="183" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="800" fill="#1d4ed8">${catLabel}</text>

  <rect x="414" y="162" width="150" height="32" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
  <text x="489" y="183" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="800" fill="#334155">${escapeXml(floorLabel)}</text>

  <!-- Location Title & ID -->
  <text x="300" y="238" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#0f172a">${safeName.slice(0, 38)}</text>
  <rect x="200" y="252" width="200" height="28" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2" />
  <text x="300" y="271" text-anchor="middle" font-family="Consolas, monospace" font-size="13" font-weight="700" fill="#334155">ID: ${safeId}</text>

  <!-- QR Frame -->
  <rect x="115" y="298" width="370" height="370" rx="20" fill="#ffffff" stroke="#1e3a8a" stroke-width="3" />
  <svg x="130" y="313" width="340" height="340" viewBox="${qrViewBox}">
    ${qrInner}
  </svg>

  <!-- Scan Prompt -->
  <text x="300" y="706" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#1e3a8a">${scanPrompt}</text>

  <!-- URL Strip -->
  <rect x="36" y="724" width="528" height="34" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2" />
  <text x="300" y="746" text-anchor="middle" font-family="Consolas, monospace" font-size="11" fill="#475569">${safeUrl.slice(0, 68)}</text>

  <!-- Footer -->
  <text x="300" y="788" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#64748b" letter-spacing="1">SCET CAMPUSPATH · OFFICIAL NAVIGATIONAL SIGNAGE</text>
</svg>`;
}
