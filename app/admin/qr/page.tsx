'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { nodes } from '../../../lib/graph';
import {
  buildCampusSignageDirectory,
  buildPrintablePosterSvg,
  generateQrSvg,
  getAppBaseUrl,
  normalizeBaseUrl,
  isLocalOrPrivateUrl,
  CheckpointCategory,
} from '../../../lib/qr-generator';

export default function QrManagementPage() {
  const [baseUrl, setBaseUrl] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CheckpointCategory | 'all'>('all');
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Automatically detect and default to active browser origin on mount (e.g. https://your-domain.vercel.app)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      const liveOrigin = window.location.origin;
      setBaseUrl((prev) => (prev.trim() ? prev : liveOrigin));
    }
  }, []);

  const effectiveBaseUrl = useMemo(() => {
    if (baseUrl.trim()) {
      return normalizeBaseUrl(baseUrl);
    }
    return getAppBaseUrl();
  }, [baseUrl]);

  const isLocal = useMemo(() => {
    return isLocalOrPrivateUrl(effectiveBaseUrl);
  }, [effectiveBaseUrl]);

  const directory = useMemo(() => {
    return buildCampusSignageDirectory(nodes, effectiveBaseUrl);
  }, [effectiveBaseUrl]);

  const filteredDirectory = useMemo(() => {
    return directory.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedFloor !== 'all' && item.floor !== selectedFloor) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesId = item.nodeId.toLowerCase().includes(q);
        return matchesName || matchesId;
      }
      return true;
    });
  }, [directory, selectedCategory, selectedFloor, searchQuery]);

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleDownloadSvg = (svgMarkup: string, filename: string) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container" style={{ maxWidth: '1240px' }}>
      {/* Top Header */}
      <header className="app-header no-print">
        <Link href="/" className="brand-wrapper" style={{ textDecoration: 'none' }}>
          <div className="brand-logo-badge" aria-hidden="true">←</div>
          <div className="brand-info">
            <div className="brand-title-row">
              <h1 className="brand-name" style={{ fontSize: '18px' }}>QR Signage Management Suite</h1>
              <span className="college-pill">ADMIN UTILITY</span>
            </div>
            <p className="brand-tagline">SCET · Suryodaya College of Engineering &amp; Technology</p>
          </div>
        </Link>
        <div className="header-badges">
          <button
            type="button"
            className="btn-scan"
            onClick={() => window.print()}
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            🖨️ Print Signage Cards (Ctrl+P)
          </button>
        </div>
      </header>

      {/* Production / Local Domain Status Alert */}
      <section className="card-panel no-print" style={{
        marginBottom: '16px',
        backgroundColor: isLocal ? 'var(--color-warning-bg)' : 'var(--color-success-bg)',
        borderColor: isLocal ? 'var(--color-warning-border)' : 'var(--color-success-border)',
        padding: '14px 18px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }} aria-hidden="true">
            {isLocal ? '⚠️' : '✅'}
          </span>
          <div>
            <div style={{
              fontSize: '13px',
              fontWeight: 800,
              color: isLocal ? 'var(--color-warning-dark)' : 'var(--color-success-dark)',
            }}>
              {isLocal
                ? `Local Development Host Detected (${effectiveBaseUrl})`
                : `Production HTTPS Domain Active (${effectiveBaseUrl})`}
            </div>
            <div style={{ fontSize: '12px', color: isLocal ? '#92400e' : '#065f46', marginTop: '2px', lineHeight: 1.4 }}>
              {isLocal
                ? 'QR codes generated with localhost will only open on this computer. For scanning on physical mobile phones, enter your deployed Vercel domain (e.g. https://your-project.vercel.app) or local Wi-Fi IP in the URL field below.'
                : 'All 24 QR codes below encode verified HTTPS URLs for your live Vercel deployment. They are ready to be scanned with any phone camera or printed for on-campus signage.'}
            </div>
          </div>
        </div>
      </section>

      {/* Configuration & Filter Bar */}
      <section className="card-panel no-print" style={{ marginBottom: '24px' }}>
        <div className="card-title-row">
          <span className="card-step-badge">Signage Configuration</span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
            Showing {filteredDirectory.length} of {directory.length} campus QR markers
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '12px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="domain-input" style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-brand-navy)', textTransform: 'uppercase' }}>
                Base Application URL:
              </label>
              {typeof window !== 'undefined' && window.location?.origin && baseUrl !== window.location.origin && (
                <button
                  type="button"
                  onClick={() => setBaseUrl(window.location.origin)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    fontSize: '10px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Reset to Live Origin
                </button>
              )}
            </div>
            <input
              id="domain-input"
              type="text"
              className="search-input"
              style={{ marginTop: '6px', padding: '8px 12px', fontSize: '13px' }}
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-deployed-domain.vercel.app"
            />
          </div>

          <div>
            <label htmlFor="category-select" style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-brand-navy)', textTransform: 'uppercase' }}>
              Filter by Checkpoint Type:
            </label>
            <select
              id="category-select"
              className="search-input"
              style={{ marginTop: '6px', padding: '8px 12px', fontSize: '13px' }}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as CheckpointCategory | 'all')}
            >
              <option value="all">All Categories</option>
              <option value="entrance">Main Entrances</option>
              <option value="junction">Corridor Junctions</option>
              <option value="stair_lift">Stairs &amp; Elevators</option>
              <option value="classroom">Classrooms</option>
              <option value="lab">Laboratories</option>
              <option value="office">Offices</option>
              <option value="restroom">Restrooms</option>
            </select>
          </div>

          <div>
            <label htmlFor="floor-select" style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-brand-navy)', textTransform: 'uppercase' }}>
              Filter by Floor:
            </label>
            <select
              id="floor-select"
              className="search-input"
              style={{ marginTop: '6px', padding: '8px 12px', fontSize: '13px' }}
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            >
              <option value="all">All Floors</option>
              <option value={0}>Ground Floor (0)</option>
              <option value={1}>First Floor (1)</option>
              <option value={2}>Second Floor (2)</option>
            </select>
          </div>

          <div>
            <label htmlFor="search-sign-input" style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-brand-navy)', textTransform: 'uppercase' }}>
              Search Name or ID:
            </label>
            <input
              id="search-sign-input"
              type="text"
              className="search-input"
              style={{ marginTop: '6px', padding: '8px 12px', fontSize: '13px' }}
              placeholder="e.g. Gate, S-34, 201..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Grid of Printable Official QR Sign Cards */}
      <div
        className="qr-signage-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px',
        }}
      >
        {filteredDirectory.map((item) => {
          const svgMarkup = generateQrSvg(item.url, { margin: 4, errorCorrectionLevel: 'M' });
          const isCopied = copiedId === item.nodeId;

          return (
            <div
              key={item.nodeId}
              className="card-panel signage-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: '24px 20px',
                border: '2px solid var(--color-border)',
                breakInside: 'avoid',
              }}
            >
              {/* Branded SCET Logo Banner for Direct Printing */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #14213D 0%, #2563EB 100%)',
                  color: '#ffffff',
                  marginBottom: '12px',
                  textAlign: 'left',
                }}
              >
                <svg width="30" height="30" viewBox="0 0 84 84" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <rect x="0" y="0" width="84" height="84" rx="18" fill="#ffffff" fillOpacity="0.16" />
                  <path d="M42 14 L64 24 V44 C64 58 54 68 42 73 C30 68 20 58 20 44 V24 Z" fill="#ffffff" />
                  <path d="M42 22 L56 28.5 V43 C56 52.5 49.5 60 42 64 C34.5 60 28 52.5 28 43 V28.5 Z" fill="#2563EB" />
                  <path d="M42 30 L49 48 L42 44.5 L35 48 Z" fill="#ffffff" />
                </svg>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, lineHeight: 1.1 }}>SCET Mapp</div>
                  <div style={{ fontSize: '9px', color: '#dbeafe', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Suryodaya College of Engineering &amp; Tech
                  </div>
                </div>
              </div>

              {/* Category & Floor Tags */}
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '10px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: item.category === 'entrance' ? 'var(--color-success-bg)' : 'var(--color-primary-subtle)',
                    color: item.category === 'entrance' ? 'var(--color-success-dark)' : 'var(--color-primary)',
                    border: `1px solid ${item.category === 'entrance' ? 'var(--color-success-border)' : 'var(--color-primary-border)'}`,
                  }}
                >
                  {item.category.replace('_', ' ')}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                  Floor {item.floor}
                </span>
              </div>

              {/* Title & Permanent Node ID */}
              <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--color-brand-navy)', marginBottom: '4px' }}>
                {item.name}
              </h2>
              <div
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-text-secondary)',
                  backgroundColor: '#f1f5f9',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  marginBottom: '14px',
                  border: '1px solid var(--color-border)',
                }}
              >
                ID: {item.nodeId}
              </div>

              {/* Verified High-Resolution Vector QR Code */}
              <div
                style={{
                  width: '180px',
                  height: '180px',
                  padding: '10px',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: '12px',
                  backgroundColor: '#ffffff',
                  marginBottom: '14px',
                  boxShadow: 'var(--shadow-sm)',
                }}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />

              {/* Scanning Instructions */}
              <p style={{ fontSize: '12px', color: 'var(--color-text-main)', fontWeight: 600, lineHeight: 1.4, marginBottom: '10px' }}>
                {item.instructions}
              </p>

              {/* Decoded URL string */}
              <div
                style={{
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-text-secondary)',
                  wordBreak: 'break-all',
                  padding: '6px 10px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  width: '100%',
                  marginBottom: '12px',
                }}
              >
                {item.url}
              </div>

              {/* Action Buttons for Admin (Hidden in print) */}
              <div className="no-print" style={{ display: 'flex', gap: '8px', width: '100%', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: '6px 10px', fontSize: '11px', minHeight: '36px' }}
                  onClick={() => handleCopyUrl(item.url, item.nodeId)}
                >
                  {isCopied ? '✅ Copied!' : '📋 Copy URL'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: '6px 10px', fontSize: '11px', minHeight: '36px' }}
                  onClick={() =>
                    handleDownloadSvg(
                      buildPrintablePosterSvg(item, svgMarkup),
                      `scet-poster-${item.nodeId.toLowerCase()}`
                    )
                  }
                >
                  ⬇️ Poster (Logo)
                </button>
              </div>

              {/* Bottom Print Footer */}
              <div style={{ fontSize: '9px', color: '#94a3b8', marginTop: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                SCET CampusPath · Official Navigational Signage
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
