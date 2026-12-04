'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Scanner from '../components/Scanner';
import { fetchCampusData, CampusDataset } from '../../lib/database';
import { getNode } from '../../lib/graph';
import { verifyDestinationQr, QrVerificationResult } from '../../lib/qr';
import { useLanguage, LANGUAGE_LABELS, Language } from '../../lib/i18n';

function getFloorLabel(floorNum: number | undefined, floors: { id: number; name: string }[]): string {
  if (floorNum === undefined || floorNum === null) return 'Campus Level';
  const found = floors.find((f) => f.id === floorNum);
  return found ? `${found.name} (Floor ${floorNum})` : `Floor ${floorNum}`;
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const { lang, setLang, t } = useLanguage();
  const [dataset, setDataset] = useState<CampusDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Expected target room ID
  const [targetId, setTargetId] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [verificationResult, setVerificationResult] = useState<QrVerificationResult | null>(null);

  // Initialize dataset and read query parameters
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchCampusData();
        if (!mounted) return;
        setDataset(data);

        // Determine target destination
        const queryTarget = searchParams.get('target');
        const queryScanned = searchParams.get('node') || searchParams.get('s');
        const savedTarget = typeof window !== 'undefined' ? localStorage.getItem('campuspath_target') : null;

        const effectiveTarget = queryTarget || savedTarget || 'F1_S34';
        setTargetId(effectiveTarget);

        // If the QR directly encoded both target and scanned node (e.g. /verify?target=F1_S34&node=F1_S34)
        if (queryScanned) {
          const res = verifyDestinationQr(queryScanned, effectiveTarget, data.nodes);
          setVerificationResult(res);
          if (res.status === 'MATCH' && typeof window !== 'undefined') {
            localStorage.setItem(
              'campuspath_verified',
              JSON.stringify({
                targetId: effectiveTarget,
                time: new Date().toISOString(),
              })
            );
          }
        }
      } catch (err) {
        console.error('Failed to load campus data for verification:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  const nodes = useMemo(() => dataset?.nodes || [], [dataset]);
  const floors = useMemo(() => dataset?.floors || [], [dataset]);
  const targetNode = useMemo(() => getNode(targetId, nodes), [targetId, nodes]);

  // Handle scanned destination QR
  const handleScanRoomQr = useCallback(
    (rawScanned: string) => {
      if (!targetId) return;
      const result = verifyDestinationQr(rawScanned, targetId, nodes);
      setVerificationResult(result);
      setShowScanner(false);

      if (result.status === 'MATCH') {
        localStorage.setItem(
          'campuspath_verified',
          JSON.stringify({
            targetId,
            time: new Date().toISOString(),
          })
        );
      }
    },
    [targetId, nodes]
  );

  const handleResetTargetForNewSearch = () => {
    try {
      localStorage.removeItem('campuspath_target');
    } catch {
      // Ignore storage errors
    }
  };

  if (isLoading) {
    return (
      <div className="app-container" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
        <p style={{ fontWeight: 700, color: 'var(--color-brand-navy)' }}>
          Loading SCET destination verification system...
        </p>
      </div>
    );
  }

  const isMatch = verificationResult?.status === 'MATCH';
  const verifiedNode = verificationResult?.scannedNode || targetNode;
  const verifiedFloorLabel = getFloorLabel(verifiedNode?.floor, floors);

  return (
    <div className="app-container">
      {/* Scoped animations for Phase 5 Arrival Experience */}
      <style>{`
        @keyframes arrivalCardIn {
          0% {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes arrivalBadgePop {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          65% {
            opacity: 1;
            transform: scale(1.08);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes arrivalCheckDraw {
          0% {
            stroke-dashoffset: 48;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes arrivalPulseRing {
          0% {
            transform: scale(0.92);
            opacity: 0.65;
          }
          100% {
            transform: scale(1.35);
            opacity: 0;
          }
        }
        .arrival-success-card {
          animation: arrivalCardIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .arrival-icon-wrap {
          position: relative;
          width: 84px;
          height: 84px;
          margin: 0 auto 20px auto;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: arrivalBadgePop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .arrival-pulse-ring {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background-color: rgba(16, 185, 129, 0.22);
          animation: arrivalPulseRing 1.8s ease-out infinite;
        }
        .arrival-check-path {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: arrivalCheckDraw 0.45s ease-out 0.2s forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .arrival-success-card,
          .arrival-icon-wrap,
          .arrival-pulse-ring,
          .arrival-check-path {
            animation: none !important;
            stroke-dashoffset: 0 !important;
          }
        }
      `}</style>

      {/* Header */}
      <header className="app-header">
        <Link href="/" className="brand-wrapper" style={{ textDecoration: 'none' }}>
          <div className="brand-logo-badge" aria-hidden="true">←</div>
          <div className="brand-info">
            <div className="brand-title-row">
              <h1 className="brand-name" style={{ fontSize: '18px' }}>Destination Verification</h1>
              <span className="college-pill">ARRIVAL CHECK</span>
            </div>
            <p className="brand-tagline">Suryodaya College of Engineering &amp; Technology</p>
          </div>
        </Link>
        <div className="header-badges" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div
            role="group"
            aria-label="Language selector"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: '#f1f5f9',
              padding: '3px',
              borderRadius: '9999px',
              border: '1px solid #e2e8f0',
            }}
          >
            {(['en', 'hi', 'mr'] as Language[]).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  style={{
                    border: 'none',
                    borderRadius: '9999px',
                    padding: '4px 9px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: active ? '#1e3a8a' : 'transparent',
                    color: active ? '#ffffff' : '#475569',
                    transition: 'background-color 0.15s ease, color 0.15s ease',
                  }}
                >
                  {LANGUAGE_LABELS[code]}
                </button>
              );
            })}
          </div>
          <span className="badge-demo-warn">DEMO VERIFY</span>
        </div>
      </header>

      {/* Phase 5: Professional Arrival Completion Screen (only when status === 'MATCH') */}
      {isMatch ? (
        <section
          className="card-panel arrival-success-card"
          role="status"
          aria-live="polite"
          style={{
            textAlign: 'center',
            padding: '36px 24px',
            background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 55%)',
            borderColor: '#86efac',
            borderWidth: '1.5px',
          }}
        >
          {/* Animated Green Success Icon */}
          <div className="arrival-icon-wrap" aria-hidden="true">
            <div className="arrival-pulse-ring" />
            <svg width="84" height="84" viewBox="0 0 84 84" fill="none">
              <circle cx="42" cy="42" r="40" fill="#10b981" stroke="#dcfce7" strokeWidth="4" />
              <path
                d="M25 43.5L36.5 55L59 31"
                stroke="#ffffff"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="arrival-check-path"
              />
            </svg>
          </div>

          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              color: '#047857',
              backgroundColor: '#d1fae5',
              padding: '4px 12px',
              borderRadius: '9999px',
              marginBottom: '12px',
            }}
          >
            {t.verifiedDest}
          </span>

          <h2
            style={{
              fontSize: '26px',
              fontWeight: 800,
              color: 'var(--color-brand-navy)',
              letterSpacing: '-0.4px',
              marginBottom: '10px',
            }}
          >
            {t.arrivedHeading}
          </h2>

          <p
            style={{
              fontSize: '15px',
              color: 'var(--color-text-secondary)',
              maxWidth: '460px',
              margin: '0 auto 22px auto',
              lineHeight: 1.55,
            }}
          >
            {t.arrivedMessage}
          </p>

          {/* Verified Destination Details Card */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #bbf7d0',
              borderRadius: '14px',
              padding: '16px 20px',
              maxWidth: '440px',
              margin: '0 auto 26px auto',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.08)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: '#047857',
                marginBottom: '4px',
              }}
            >
              {t.verifiedDest}
            </div>
            <div
              style={{
                fontSize: '18px',
                fontWeight: 800,
                color: 'var(--color-brand-navy)',
              }}
            >
              {verifiedNode?.name || targetId}
            </div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-text-secondary)',
                marginTop: '4px',
              }}
            >
              {verifiedFloorLabel}
            </div>
          </div>

          {/* Primary Navigation Actions */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
              maxWidth: '460px',
              margin: '0 auto',
            }}
          >
            <Link
              href="/?view=map"
              className="btn-primary"
              style={{ flex: '1 1 200px', textDecoration: 'none', minHeight: '46px' }}
              onClick={handleResetTargetForNewSearch}
            >
              🧭 {t.findAnother}
            </Link>
            <Link
              href="/"
              className="btn-secondary"
              style={{ flex: '1 1 160px', textDecoration: 'none', minHeight: '46px' }}
            >
              🏠 {t.backToHome}
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* Target Destination Card */}
          <section className="card-panel">
            <div className="card-title-row">
              <span className="card-step-badge">Expected Target</span>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Scan the official sign outside the classroom door
              </span>
            </div>

            <div className="checkpoint-row" style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
              <div className="checkpoint-info">
                <div
                  className="checkpoint-pin-box"
                  style={{ backgroundColor: '#fef3c7', borderColor: '#fcd34d', color: '#b45309' }}
                  aria-hidden="true"
                >
                  🎯
                </div>
                <div>
                  <span className="checkpoint-label" style={{ color: '#b45309' }}>Target Room:</span>
                  <div className="checkpoint-name">
                    {targetNode?.name || targetId}{' '}
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                      ({getFloorLabel(targetNode?.floor, floors)})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Change Target Dropdown */}
            <div style={{ marginTop: '14px' }}>
              <label
                htmlFor="target-change-select"
                style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}
              >
                Change target room:
              </label>
              <select
                id="target-change-select"
                className="search-input"
                style={{ padding: '8px 12px', marginTop: '6px' }}
                value={targetId}
                onChange={(e) => {
                  setTargetId(e.target.value);
                  setVerificationResult(null);
                }}
              >
                {nodes
                  .filter((n) => n.type === 'room' || n.type === 'lab' || n.type === 'office' || n.type === 'restroom')
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} (Floor {n.floor}) — {n.id}
                    </option>
                  ))}
              </select>
            </div>

            {/* Trigger Scanner Button */}
            <div style={{ marginTop: '18px' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
                onClick={() => setShowScanner(true)}
              >
                📷 Scan Classroom Door QR Code
              </button>
            </div>
          </section>

          {/* Error / Mismatch / Unknown QR Feedback (never shows arrival success) */}
          {verificationResult && (
            <section
              className={`verification-result-box ${
                verificationResult.status === 'MISMATCH' ? 'mismatch' : 'unknown'
              }`}
              role="alert"
              aria-live="assertive"
            >
              <div className="res-header">
                <span style={{ fontSize: '32px' }} aria-hidden="true">
                  {verificationResult.status === 'MISMATCH' ? '❌' : '⚠️'}
                </span>
                <div>
                  <h2 className="res-title">
                    {verificationResult.status === 'MISMATCH'
                      ? t.mismatchTitle
                      : verificationResult.status === 'UNKNOWN_SCANNED'
                      ? 'Unknown Campus Checkpoint'
                      : verificationResult.status === 'INVALID_FORMAT'
                      ? 'Invalid QR Code Format'
                      : 'No Target Room Selected'}
                  </h2>
                  <p className="res-msg">
                    {verificationResult.status === 'MISMATCH'
                      ? `You scanned: ${verificationResult.scannedNode?.name || verificationResult.scannedId} (${getFloorLabel(
                          verificationResult.scannedNode?.floor,
                          floors
                        )}). Expected destination: ${targetNode?.name || targetId} (${getFloorLabel(
                          targetNode?.floor,
                          floors
                        )}).`
                      : verificationResult.message}
                  </p>
                </div>
              </div>

              {verificationResult.status === 'MISMATCH' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-brand-navy)' }}>
                    {t.mismatchHint}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <Link
                      href={`/navigation?node=${encodeURIComponent(
                        verificationResult.scannedId || ''
                      )}&to=${encodeURIComponent(targetId)}`}
                      className="res-reroute-btn"
                      style={{ textDecoration: 'none' }}
                    >
                      🔄 Re-route to {targetNode?.name || targetId}
                    </Link>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowScanner(true)}
                    >
                      📷 {t.scanCheckpoint}
                    </button>
                  </div>
                </div>
              )}

              {verificationResult.status !== 'MISMATCH' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowScanner(true)}
                  >
                    📷 {t.scanCheckpoint}
                  </button>
                  <Link href="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
                    🏠 {t.backToHome}
                  </Link>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Camera Scanner Modal */}
      {showScanner && (
        <Scanner
          title="Scan Room QR Code"
          helperText="Scan the official QR code located at the room door."
          onScan={handleScanRoomQr}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Information & Regulatory Notice */}
      <section className="card-panel" style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-brand-navy)', marginBottom: '8px' }}>
          About Destination Verification
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Official classroom QR markers contain permanent node IDs (e.g. <code>F1_S34</code>).
          The CampusPath engine compares the scanned node with the target room selected during route calculation.
          <br />
          <strong>Important:</strong> Static QR codes serve as navigational arrival assistance only and do not constitute cryptographically secure proof of attendance or identity.
        </p>
      </section>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="app-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 600 }}>Loading destination verification...</p>
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
