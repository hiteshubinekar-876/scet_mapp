'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import FloorMap from '../components/FloorMap';
import DirectionsPanel from '../components/DirectionsPanel';
import FloorSelector from '../components/FloorSelector';
import Scanner from '../components/Scanner';
import { fetchCampusData, CampusDataset } from '../../lib/database';
import { shortestPath, getNode } from '../../lib/graph';
import { buildRouteDetails, NavigationStep } from '../../lib/navigation';
import { parseQrPayload } from '../../lib/qr';
import { useLanguage, LANGUAGE_LABELS, Language } from '../../lib/i18n';

function getStepTransitionBadge(step: NavigationStep): {
  label: string;
  icon: string;
  bg: string;
  color: string;
  border: string;
} {
  if (step.action === 'stairs' || (step.floorChange && step.icon === 'stairs')) {
    return {
      label: step.floorChange
        ? `Staircase Transition · Floor ${step.floorChange.from} → Floor ${step.floorChange.to}`
        : 'Staircase Transition',
      icon: '🪜',
      bg: '#f5f3ff',
      color: '#6d28d9',
      border: '#ddd6fe',
    };
  }
  if (step.action === 'lift' || (step.floorChange && step.icon === 'lift')) {
    return {
      label: step.floorChange
        ? `Lift / Elevator Transition · Floor ${step.floorChange.from} → Floor ${step.floorChange.to}`
        : 'Lift / Elevator Transition',
      icon: '🛗',
      bg: '#ecfeff',
      color: '#0e7490',
      border: '#a5f3fc',
    };
  }
  if (step.action === 'arrive') {
    return {
      label: `Destination Arrival · Floor ${step.toNode.floor}`,
      icon: '🎯',
      bg: '#ecfdf5',
      color: '#047857',
      border: '#a7f3d0',
    };
  }
  return {
    label: `Corridor Walk · Floor ${step.toNode.floor}`,
    icon: '🚶',
    bg: '#eff6ff',
    color: '#1d4ed8',
    border: '#bfdbfe',
  };
}

function NavigationContent() {
  const searchParams = useSearchParams();
  const [dataset, setDataset] = useState<CampusDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ingest and sanitize URL params
  const rawStart = searchParams.get('node') || searchParams.get('s');
  const rawTo = searchParams.get('to') || searchParams.get('destination');
  const initialStart = (rawStart ? parseQrPayload(rawStart) : null) || 'GATE_MAIN';
  const initialTo = (rawTo ? parseQrPayload(rawTo) : null) || 'F1_S34';
  const initialAcc = searchParams.get('accessible') === '1' || searchParams.get('accessible') === 'true';

  const { lang, setLang, t } = useLanguage();
  const [startId, setStartId] = useState(initialStart);
  const [destinationId, setDestinationId] = useState(initialTo);
  const [accessibleOnly, setAccessibleOnly] = useState(initialAcc);
  const [activeFloor, setActiveFloor] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [showScanner, setShowScanner] = useState(false);
  const [checkpointFeedback, setCheckpointFeedback] = useState<{
    type: 'on_route' | 'off_route' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchCampusData();
        if (mounted) {
          setDataset(data);
          const startNode = getNode(initialStart, data.nodes);
          if (startNode) setActiveFloor(startNode.floor);
        }
      } catch (err) {
        console.error('Failed to load navigation data:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [initialStart]);

  const nodes = useMemo(() => dataset?.nodes || [], [dataset]);
  const edges = useMemo(() => dataset?.edges || [], [dataset]);
  const floors = useMemo(() => dataset?.floors || [], [dataset]);

  const startNode = useMemo(() => getNode(startId, nodes), [startId, nodes]);
  const destNode = useMemo(() => getNode(destinationId, nodes), [destinationId, nodes]);

  const path = useMemo(() => {
    if (!startId || !destinationId || nodes.length === 0) return [];
    return shortestPath(startId, destinationId, accessibleOnly, nodes, edges);
  }, [startId, destinationId, accessibleOnly, nodes, edges]);

  const route = useMemo(() => {
    if (path.length < 2) return null;
    return buildRouteDetails(path, nodes, edges);
  }, [path, nodes, edges]);

  // Keep activeStepIndex within bounds whenever route changes
  const safeStepIndex = route && route.steps.length > 0
    ? Math.min(Math.max(activeStepIndex, 0), route.steps.length - 1)
    : 0;
  const activeStep = route && route.steps.length > 0 ? route.steps[safeStepIndex] : null;

  const handleGoToStep = (nextIndex: number) => {
    if (!route || route.steps.length === 0) return;
    const clamped = Math.min(Math.max(nextIndex, 0), route.steps.length - 1);
    setActiveStepIndex(clamped);
    const step = route.steps[clamped];
    if (step) {
      setActiveFloor(step.toNode.floor);
    }
  };

  const handleToggleAccessible = () => {
    setAccessibleOnly((prev) => !prev);
    setActiveStepIndex(0);
    setCheckpointFeedback(null);
  };

  const handleUpdateLocation = (scannedRaw: string) => {
    const id = parseQrPayload(scannedRaw);
    const scannedNode = id ? getNode(id, nodes) : undefined;
    if (!id || !scannedNode) {
      setCheckpointFeedback({
        type: 'error',
        message: 'Unrecognized QR checkpoint. Please scan an official CampusPath QR sign.',
      });
      setShowScanner(false);
      return;
    }

    if (route && route.steps.length > 0 && path.includes(scannedNode.id)) {
      let targetStepIdx = route.steps.findIndex((s) => s.fromNode.id === scannedNode.id);
      if (targetStepIdx === -1) {
        const toIdx = route.steps.findIndex((s) => s.toNode.id === scannedNode.id);
        targetStepIdx = toIdx !== -1 ? Math.min(toIdx + 1, route.steps.length - 1) : route.steps.length - 1;
      }
      if (scannedNode.id === destNode?.id) {
        targetStepIdx = route.steps.length - 1;
      }
      setActiveStepIndex(targetStepIdx);
      setActiveFloor(scannedNode.floor);
      setCheckpointFeedback({
        type: 'on_route',
        message: `${t.onRouteSynced} (${scannedNode.name} · Floor ${scannedNode.floor})`,
      });
      setShowScanner(false);
      return;
    }

    setStartId(scannedNode.id);
    setActiveFloor(scannedNode.floor);
    setActiveStepIndex(0);
    setCheckpointFeedback({
      type: 'off_route',
      message: `${t.offRouteRerouted} (${scannedNode.name} · Floor ${scannedNode.floor})`,
    });
    setShowScanner(false);
  };

  if (isLoading) {
    return (
      <div className="app-container" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
        <p style={{ fontWeight: 700, color: 'var(--color-brand-navy)' }}>
          Loading SCET Active Navigation HUD...
        </p>
      </div>
    );
  }

  const isSameLocation = Boolean(startNode && destNode && startNode.id === destNode.id);
  const hasUnknownEndpoint = !startNode || !destNode;

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="app-header">
        <Link href="/" className="brand-wrapper" style={{ textDecoration: 'none' }}>
          <div className="brand-logo-badge" aria-hidden="true">←</div>
          <div className="brand-info">
            <div className="brand-title-row">
              <h1 className="brand-name" style={{ fontSize: '18px' }}>Active Navigation HUD</h1>
              <span className="college-pill">GUIDANCE MODE</span>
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
          <span className="badge-demo-warn">DEMO HUD</span>
        </div>
      </header>

      {/* Prominent Wheelchair-Friendly Toggle Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px',
          padding: '10px 14px',
          borderRadius: '12px',
          backgroundColor: accessibleOnly ? '#ecfeff' : '#ffffff',
          border: accessibleOnly ? '1.5px solid #06b6d4' : '1px solid var(--color-border-subtle, #e2e8f0)',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <button
          type="button"
          onClick={handleToggleAccessible}
          aria-pressed={accessibleOnly}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 14px',
            borderRadius: '9999px',
            border: accessibleOnly ? '1.5px solid #0e7490' : '1.5px solid #cbd5e1',
            backgroundColor: accessibleOnly ? '#0e7490' : '#f8fafc',
            color: accessibleOnly ? '#ffffff' : 'var(--color-brand-navy)',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            minHeight: '38px',
          }}
        >
          <span aria-hidden="true">♿</span>
          <span>{t.wheelchairFriendly}</span>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 7px',
              borderRadius: '9999px',
              backgroundColor: accessibleOnly ? 'rgba(255,255,255,0.22)' : '#e2e8f0',
              color: accessibleOnly ? '#ffffff' : '#475569',
            }}
          >
            {accessibleOnly ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          className="btn-scan"
          onClick={() => setShowScanner(true)}
          aria-label={t.scanCheckpoint}
          style={{ minHeight: '38px' }}
        >
          📷 {t.scanCheckpoint}
        </button>
      </div>

      {checkpointFeedback && (
        <div
          role="status"
          aria-live="polite"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '10px 14px',
            marginBottom: '14px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            backgroundColor:
              checkpointFeedback.type === 'on_route'
                ? '#ecfdf5'
                : checkpointFeedback.type === 'off_route'
                ? '#eff6ff'
                : '#fef2f2',
            color:
              checkpointFeedback.type === 'on_route'
                ? '#047857'
                : checkpointFeedback.type === 'off_route'
                ? '#1d4ed8'
                : '#b91c1c',
            border:
              checkpointFeedback.type === 'on_route'
                ? '1px solid #a7f3d0'
                : checkpointFeedback.type === 'off_route'
                ? '1px solid #bfdbfe'
                : '1px solid #fecaca',
          }}
        >
          <span>
            {checkpointFeedback.type === 'on_route'
              ? '✅ '
              : checkpointFeedback.type === 'off_route'
              ? '🔄 '
              : '⚠️ '}
            {checkpointFeedback.message}
          </span>
          <button
            type="button"
            onClick={() => setCheckpointFeedback(null)}
            aria-label="Dismiss checkpoint notification"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontWeight: 800,
              color: 'inherit',
            }}
          >
            ✕
          </button>
        </div>
      )}

      {route ? (
        <>
          {/* Top Route Summary Banner: Starting Point, Final Destination, Valid Distance/Time */}
          <div
            className="card-panel"
            style={{
              padding: '16px 20px',
              backgroundColor: 'var(--color-primary-subtle)',
              borderColor: 'var(--color-primary-border)',
              marginBottom: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ flex: '1 1 260px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '10px',
                    marginBottom: '8px',
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#047857',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Starting Point
                    </span>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--color-brand-navy)' }}>
                      🟢 {route.startNode.name}{' '}
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                        (Floor {route.startNode.floor})
                      </span>
                    </div>
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        color: 'var(--color-primary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Final Destination
                    </span>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--color-brand-navy)' }}>
                      🎯 {route.destinationNode.name}{' '}
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                        (Floor {route.destinationNode.floor})
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  {route.totalDistanceMeters > 0 && (
                    <span>
                      {t.distanceLabel}: <strong>{route.totalDistanceMeters}m</strong>
                    </span>
                  )}
                  {route.estimatedTimeSeconds > 0 && (
                    <span>
                      · {t.estTimeLabel}: <strong>{route.estimatedTimeFormatted}</strong>
                    </span>
                  )}
                  <span>
                    · {route.floorsTraversed.length} floor{route.floorsTraversed.length > 1 ? 's' : ''}
                  </span>
                  {accessibleOnly && <span>· ♿ {t.wheelchairFriendly}</span>}
                </div>
                <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '6px', marginBottom: 0 }}>
                  {t.checkpointHint}
                </p>
              </div>

              <button
                type="button"
                className="btn-scan"
                onClick={() => setShowScanner(true)}
                aria-label={t.scanCheckpoint}
              >
                📷 {t.scanCheckpoint}
              </button>
            </div>
          </div>

          {/* Active Step-by-Step Navigator Card (Previous Step / Next Step + Auto Floor Switch) */}
          {activeStep && (
            <section
              className="card-panel"
              aria-label="Active step navigation controls"
              style={{
                marginBottom: '18px',
                borderColor: 'var(--color-primary-border)',
                padding: '16px 20px',
              }}
            >
              {(() => {
                const badge = getStepTransitionBadge(activeStep);
                return (
                  <>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '10px',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        <span aria-hidden="true">{badge.icon}</span>
                        {badge.label}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                        Step {safeStepIndex + 1} of {route.steps.length}
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: '17px',
                        fontWeight: 800,
                        color: 'var(--color-brand-navy)',
                        marginBottom: '4px',
                      }}
                    >
                      {activeStep.instruction}
                    </p>

                    <div
                      style={{
                        fontSize: '13px',
                        color: 'var(--color-text-secondary)',
                        marginBottom: '14px',
                      }}
                    >
                      From <strong>{activeStep.fromNode.name}</strong> → To{' '}
                      <strong>{activeStep.toNode.name}</strong>
                      {activeStep.distanceMeters > 0 && ` · ~${activeStep.distanceMeters}m`}
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ flex: '1 1 140px', minHeight: '44px' }}
                        disabled={safeStepIndex === 0}
                        onClick={() => handleGoToStep(safeStepIndex - 1)}
                        aria-label={t.previousStep}
                      >
                        ← {t.previousStep}
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ flex: '1 1 140px', minHeight: '44px' }}
                        disabled={safeStepIndex >= route.steps.length - 1}
                        onClick={() => handleGoToStep(safeStepIndex + 1)}
                        aria-label={t.nextStep}
                      >
                        {t.nextStep} →
                      </button>
                    </div>
                  </>
                );
              })()}
            </section>
          )}

          {/* Desktop Two-Column View */}
          <div className="desktop-split-grid">
            {/* Left Column: Turn-by-Turn Directions */}
            <div className="desktop-split-sidebar">
              <DirectionsPanel
                route={route}
                activeFloor={activeFloor}
                onSelectFloor={(f) => setActiveFloor(f)}
              />
            </div>

            {/* Right Column: Multi-Floor Selector & Interactive Map */}
            <div className="desktop-split-main">
              <FloorSelector
                floors={floors}
                activeFloor={activeFloor}
                routeFloors={route.floorsTraversed}
                onSelectFloor={(f) => setActiveFloor(f)}
              />

              <FloorMap
                floor={activeFloor}
                floorName={floors.find((f) => f.id === activeFloor)?.name || `Floor ${activeFloor}`}
                path={path}
                startNodeId={startNode?.id || startId}
                destinationNodeId={destNode?.id || destinationId}
                nodes={nodes}
                edges={edges}
              />
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="bottom-nav-bar">
            <div className="nav-bar-inner">
              <Link
                href={`/verify?target=${encodeURIComponent(destNode?.id || destinationId)}`}
                className="btn-primary"
                style={{ width: '100%', textDecoration: 'none' }}
              >
                ✅ Verify Arrival at Room
              </Link>
            </div>
          </div>
        </>
      ) : isSameLocation && destNode ? (
        <div className="card-panel" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <span style={{ fontSize: '34px' }} aria-hidden="true">📍</span>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-brand-navy)', marginTop: '10px' }}>
            You are already at {destNode.name}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
            Floor {destNode.floor}. Scan the door QR code to confirm your arrival.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '18px' }}>
            <Link
              href={`/verify?target=${encodeURIComponent(destNode.id)}`}
              className="btn-primary"
              style={{ textDecoration: 'none' }}
            >
              ✅ Verify Arrival
            </Link>
            <Link href="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t.backToHome}
            </Link>
          </div>
        </div>
      ) : (
        <div className="card-panel" style={{ textAlign: 'center', padding: '48px 20px' }} role="alert">
          <span style={{ fontSize: '32px' }} aria-hidden="true">⚠️</span>
          <p style={{ fontWeight: 800, color: 'var(--color-danger-dark)', marginTop: '10px' }}>
            {hasUnknownEndpoint
              ? 'Starting checkpoint or destination was not found on the campus map.'
              : accessibleOnly
              ? 'No wheelchair-accessible route found between these locations.'
              : 'No walkable route found between these locations.'}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '16px' }}>
            {accessibleOnly && !hasUnknownEndpoint && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setAccessibleOnly(false)}
              >
                Show Standard Route (Includes Stairs)
              </button>
            )}
            <Link href="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t.backToHome}
            </Link>
          </div>
        </div>
      )}

      {showScanner && (
        <Scanner
          title={t.scanCheckpoint}
          helperText={t.checkpointHint}
          onScan={handleUpdateLocation}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}

export default function NavigationPage() {
  return (
    <Suspense
      fallback={
        <div className="app-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 600 }}>Initializing navigation HUD...</p>
        </div>
      }
    >
      <NavigationContent />
    </Suspense>
  );
}
