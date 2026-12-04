'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import FloorMap from './components/FloorMap';
import DestinationSearch from './components/DestinationSearch';
import DirectionsPanel from './components/DirectionsPanel';
import FloorSelector from './components/FloorSelector';
import WelcomeScreen from './components/WelcomeScreen';
import ScetGuide from './components/ScetGuide';
import Scanner from './components/Scanner';
import { fetchCampusData, CampusDataset } from '../lib/database';
import { shortestPath, getNode } from '../lib/graph';
import { buildRouteDetails } from '../lib/navigation';
import { parseQrPayload } from '../lib/qr';
import { useLanguage, LANGUAGE_LABELS, Language } from '../lib/i18n';
import { useStepEstimator } from '../lib/useStepEstimator';

function formatFloorName(floor: number): string {
  if (floor === 0) return 'Ground Floor';
  if (floor === 1) return 'First Floor';
  if (floor === 2) return 'Second Floor';
  return `Floor ${floor}`;
}

function HomeContent() {
  const searchParams = useSearchParams();
  const { lang, setLang, t } = useLanguage();
  const [dataset, setDataset] = useState<CampusDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);

  // Navigation State
  const [startId, setStartId] = useState('GATE_MAIN');
  const [destinationId, setDestinationId] = useState('F2_S34');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [activeFloor, setActiveFloor] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Mid-Route Checkpoint Scanner & Step Estimator State
  const [showCheckpointScanner, setShowCheckpointScanner] = useState(false);
  const [stepEstimatorEnabled, setStepEstimatorEnabled] = useState(false);
  const stepEstimator = useStepEstimator(stepEstimatorEnabled);
  const [resyncNotice, setResyncNotice] = useState<{
    type: 'on-route' | 'off-route' | 'error';
    message: string;
  } | null>(null);

  // Checkpoint Ingestion & Verification State
  const [checkpointStatus, setCheckpointStatus] = useState<{
    type: 'recognized' | 'invalid' | 'direct';
    nodeId?: string;
    message: string;
  }>({
    type: 'direct',
    message: 'Opened directly. Select your starting checkpoint below or scan an entrance QR with your phone camera.',
  });

  // Initial Data Fetch & Direct URL Parameter Ingestion
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchCampusData();
        if (!mounted) return;
        setDataset(data);

        // Read query parameters from native phone scan (e.g. ?node=GATE_MAIN or ?s=GATE_MAIN)
        const rawNode = searchParams.get('node') || searchParams.get('s');
        const rawTo = searchParams.get('to') || searchParams.get('destination');
        const rawAcc = searchParams.get('accessible');
        const rawView = searchParams.get('view');

        // Bypass welcome screen if QR params or explicit map view param are present
        if (rawNode || rawTo || rawView === 'map') {
          setShowWelcome(false);
        }

        if (rawNode) {
          const parsedId = parseQrPayload(rawNode);
          const recognizedNode = parsedId ? getNode(parsedId, data.nodes) : undefined;

          if (recognizedNode) {
            setStartId(recognizedNode.id);
            setActiveFloor(recognizedNode.floor);
            setCheckpointStatus({
              type: 'recognized',
              nodeId: recognizedNode.id,
              message: `Starting location recognized: ${recognizedNode.name} (Floor ${recognizedNode.floor})`,
            });
          } else {
            setCheckpointStatus({
              type: 'invalid',
              nodeId: rawNode,
              message: `Checkpoint "${rawNode}" from scanned QR was not found on this campus map. Please select a valid checkpoint below.`,
            });
          }
        } else if (typeof window !== 'undefined') {
          // Restore last selected origin checkpoint on page refresh when no URL override is provided
          const savedStart = localStorage.getItem('campuspath_start');
          if (savedStart) {
            const parsedSaved = parseQrPayload(savedStart);
            const savedNode = parsedSaved ? getNode(parsedSaved, data.nodes) : undefined;
            if (savedNode) {
              setStartId(savedNode.id);
              setActiveFloor(savedNode.floor);
            }
          }
        }

        if (rawTo) {
          const parsedTo = parseQrPayload(rawTo);
          const recognizedDest = parsedTo ? getNode(parsedTo, data.nodes) : undefined;
          if (recognizedDest) {
            setDestinationId(recognizedDest.id);
          }
        } else if (typeof window !== 'undefined') {
          // Restore last selected destination on page refresh
          const savedTarget = localStorage.getItem('campuspath_target');
          if (savedTarget) {
            const parsedTarget = parseQrPayload(savedTarget);
            const savedDest = parsedTarget ? getNode(parsedTarget, data.nodes) : undefined;
            if (savedDest) {
              setDestinationId(savedDest.id);
            }
          }
        }

        if (rawAcc === '1' || rawAcc === 'true') {
          setAccessibleOnly(true);
        }
      } catch (err) {
        console.error('Failed to load campus dataset:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  const nodes = useMemo(() => dataset?.nodes || [], [dataset]);
  const edges = useMemo(() => dataset?.edges || [], [dataset]);
  const floors = useMemo(() => dataset?.floors || [], [dataset]);
  const places = useMemo(() => dataset?.places || [], [dataset]);

  const startNode = useMemo(() => getNode(startId, nodes), [startId, nodes]);
  const destinationNode = useMemo(() => getNode(destinationId, nodes), [destinationId, nodes]);

  // Compute Shortest Path via Dijkstra Algorithm
  const path = useMemo(() => {
    if (!startId || !destinationId || nodes.length === 0) return [];
    return shortestPath(startId, destinationId, accessibleOnly, nodes, edges);
  }, [startId, destinationId, accessibleOnly, nodes, edges]);

  // Build Turn-by-Turn Route Details & Walking Stats
  const route = useMemo(() => {
    if (path.length < 2) return null;
    return buildRouteDetails(path, nodes, edges);
  }, [path, nodes, edges]);

  const isAlreadyAtDestination = useMemo(() => {
    return Boolean(startNode && destinationNode && startNode.id === destinationNode.id);
  }, [startNode, destinationNode]);

  // Reset active step index when route changes
  useEffect(() => {
    setActiveStepIndex(0);
  }, [startId, destinationId, accessibleOnly]);

  // Automatically update active floor tab to match starting floor on route change
  useEffect(() => {
    if (route && route.floorsTraversed.length > 0) {
      if (!route.floorsTraversed.includes(activeFloor)) {
        setActiveFloor(route.floorsTraversed[0]);
      }
    }
  }, [route, activeFloor]);

  // Step change handler synced with automatic floor switching on FloorMap
  const handleStepChange = useCallback(
    (nextIndex: number) => {
      if (!route || route.steps.length === 0) return;
      const clamped = Math.min(Math.max(nextIndex, 0), route.steps.length - 1);
      setActiveStepIndex(clamped);
      const step = route.steps[clamped];
      if (step) {
        setActiveFloor(step.toNode.floor);
      }
    },
    [route]
  );

  // Floor segment click handler synced with FloorMap & step list
  const handleSelectFloorSegment = useCallback(
    (floorId: number) => {
      setActiveFloor(floorId);
      if (route && route.steps.length > 0) {
        const firstStepIdx = route.steps.findIndex(
          (s) => s.toNode.floor === floorId || s.fromNode.floor === floorId
        );
        if (firstStepIdx >= 0) {
          setActiveStepIndex(firstStepIdx);
        }
      }
    },
    [route]
  );

  // Synchronize active route to localStorage for the destination verification page
  useEffect(() => {
    if (typeof window !== 'undefined' && destinationId) {
      localStorage.setItem('campuspath_target', destinationId);
      localStorage.setItem('campuspath_start', startId);
    }
  }, [destinationId, startId]);

  // Mid-route QR Checkpoint Re-Sync Handler
  const handleCheckpointScan = useCallback(
    (decodedText: string) => {
      setShowCheckpointScanner(false);
      const parsedId = parseQrPayload(decodedText);
      const scannedNode = parsedId ? getNode(parsedId, nodes) : undefined;

      if (!scannedNode) {
        setResyncNotice({
          type: 'error',
          message: `Unrecognized checkpoint "${parsedId || decodedText}". Please scan a valid campus QR code.`,
        });
        return;
      }

      stepEstimator.reset();

      if (route && path.includes(scannedNode.id)) {
        // On-route: snap activeStepIndex & activeFloor to this checkpoint
        let targetStepIdx = 0;
        if (scannedNode.id === destinationId) {
          targetStepIdx = Math.max(0, route.steps.length - 1);
        } else {
          const nextStepIdx = route.steps.findIndex((s) => s.fromNode.id === scannedNode.id);
          if (nextStepIdx >= 0) {
            targetStepIdx = nextStepIdx;
          } else {
            const arrivedIdx = route.steps.findIndex((s) => s.toNode.id === scannedNode.id);
            targetStepIdx = arrivedIdx >= 0 ? arrivedIdx : 0;
          }
        }
        setActiveStepIndex(targetStepIdx);
        setActiveFloor(scannedNode.floor);
        setResyncNotice({
          type: 'on-route',
          message: `${t.onRouteSynced}: ${scannedNode.name} (${formatFloorName(scannedNode.floor)})`,
        });
      } else {
        // Off-route: recalculate Dijkstra from scanned node
        setStartId(scannedNode.id);
        setActiveFloor(scannedNode.floor);
        setActiveStepIndex(0);
        setCheckpointStatus({
          type: 'recognized',
          nodeId: scannedNode.id,
          message: `Re-routed from scanned checkpoint: ${scannedNode.name} (Floor ${scannedNode.floor})`,
        });
        setResyncNotice({
          type: 'off-route',
          message: `${t.offRouteRerouted}: ${scannedNode.name} (${formatFloorName(scannedNode.floor)})`,
        });
      }
    },
    [nodes, route, path, destinationId, stepEstimator, t]
  );

  if (isLoading) {
    return (
      <main className="app-container">
        <header className="app-header">
          <div className="brand-wrapper">
            <div className="brand-logo-badge">🧭</div>
            <div className="brand-info">
              <div className="brand-title-row">
                <h1 className="brand-name">SCET Mapp</h1>
                <span className="college-pill">SCET</span>
              </div>
              <p className="brand-tagline">Suryodaya College of Engineering &amp; Technology, Nagpur</p>
            </div>
          </div>
        </header>
        <div className="card-panel" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 700, color: 'var(--color-brand-navy)' }}>Loading SCET campus floor plans and navigation graph...</p>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '6px', display: 'block' }}>
            Preparing verified Dijkstra pathfinding engine
          </span>
        </div>
      </main>
    );
  }

  if (showWelcome) {
    return (
      <main className="app-container">
        <WelcomeScreen
          onStartNavigation={() => setShowWelcome(false)}
          checkpointName={checkpointStatus.type === 'recognized' ? startNode?.name : null}
          lang={lang}
          onChangeLang={setLang}
          t={t}
        />
      </main>
    );
  }

  const hasValidDistance = Boolean(route && route.totalDistanceMeters > 0);
  const hasValidTime = Boolean(route && route.estimatedTimeSeconds > 0 && route.estimatedTimeFormatted);

  return (
    <main className="app-container">
      {/* Top Header & Branding */}
      <header className="app-header">
        <Link href="/" className="brand-wrapper">
          <div className="brand-logo-badge" aria-hidden="true">🧭</div>
          <div className="brand-info">
            <div className="brand-title-row">
              <h1 className="brand-name">SCET Mapp</h1>
              <span className="college-pill">SCET</span>
            </div>
            <p className="brand-tagline">Suryodaya College of Engineering &amp; Technology, Nagpur</p>
          </div>
        </Link>

        <div className="header-badges">
          <div className="lang-switcher" role="group" aria-label="Language selector">
            {(['en', 'hi', 'mr'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-pill ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="welcome-reopen-btn"
            onClick={() => setShowWelcome(true)}
          >
            Welcome
          </button>
          <span className={`badge-source ${dataset?.source === 'demo' ? 'demo' : ''}`}>
            {dataset?.source === 'database' ? '🟢 Supabase Live' : '🟢 Offline Demo Mode'}
          </span>
          <span className="badge-demo-warn">DEMO DATA</span>
        </div>
      </header>

      {/* Checkpoint Status Banner (Recognized vs. Missing/Invalid) */}
      <div
        className="card-panel"
        style={{
          backgroundColor:
            checkpointStatus.type === 'recognized'
              ? 'var(--color-success-bg)'
              : checkpointStatus.type === 'invalid'
              ? 'var(--color-danger-bg)'
              : 'var(--color-surface)',
          borderColor:
            checkpointStatus.type === 'recognized'
              ? 'var(--color-success-border)'
              : checkpointStatus.type === 'invalid'
              ? 'var(--color-danger-border)'
              : 'var(--color-border)',
          padding: '14px 18px',
          marginBottom: '20px',
        }}
        role="status"
        aria-live="polite"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }} aria-hidden="true">
            {checkpointStatus.type === 'recognized'
              ? '📍'
              : checkpointStatus.type === 'invalid'
              ? '⚠️'
              : 'ℹ️'}
          </span>
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 800,
                color:
                  checkpointStatus.type === 'recognized'
                    ? 'var(--color-success-dark)'
                    : checkpointStatus.type === 'invalid'
                    ? 'var(--color-danger-dark)'
                    : 'var(--color-brand-navy)',
              }}
            >
              {checkpointStatus.type === 'recognized'
                ? 'Starting Checkpoint Identified'
                : checkpointStatus.type === 'invalid'
                ? 'Unrecognized Checkpoint ID'
                : 'Welcome to SCET Campus Navigation'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px', lineHeight: 1.4 }}>
              {checkpointStatus.message}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop 2-Column Responsive Layout */}
      <div className="desktop-split-grid">
        {/* Left Column: Origin Selection & Destination Search Controls */}
        <div className="desktop-split-sidebar">
          {/* Step 1: Starting Checkpoint */}
          <section className="card-panel">
            <div className="card-title-row">
              <span className="card-step-badge">1. Starting Checkpoint</span>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Set via Entrance QR
              </span>
            </div>

            {/* Current Origin Display */}
            <div className="checkpoint-row">
              <div className="checkpoint-info">
                <div className="checkpoint-pin-box" aria-hidden="true">
                  📍
                </div>
                <div>
                  <span className="checkpoint-label">Current Start Location:</span>
                  <div className="checkpoint-name">
                    {startNode?.name || startId}{' '}
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                      (Floor {startNode?.floor ?? 0})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fallback Checkpoint Dropdown */}
            <div style={{ marginTop: '12px' }}>
              <label
                htmlFor="start-checkpoint-select"
                style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}
              >
                Change starting checkpoint:
              </label>
              <select
                id="start-checkpoint-select"
                className="search-input"
                style={{ padding: '8px 12px', marginTop: '6px' }}
                value={startId}
                onChange={(e) => {
                  const selected = e.target.value;
                  setStartId(selected);
                  setActiveStepIndex(0);
                  const node = getNode(selected, nodes);
                  if (node) {
                    setActiveFloor(node.floor);
                    setCheckpointStatus({
                      type: 'recognized',
                      nodeId: node.id,
                      message: `Starting location updated: ${node.name} (Floor ${node.floor})`,
                    });
                  }
                }}
              >
                {nodes
                  .filter((n) => n.type === 'gate' || n.type === 'junction' || n.type === 'room')
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} (Floor {n.floor}) — {n.id}
                    </option>
                  ))}
              </select>
            </div>
          </section>

          {/* Step 2: Destination Selection */}
          <section className="card-panel">
            <div className="card-title-row">
              <span className="card-step-badge">2. Choose Destination</span>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Rooms, Labs &amp; Offices
              </span>
            </div>

            <DestinationSearch
              places={places}
              nodes={nodes}
              selectedNodeId={destinationId}
              onSelectDestination={(id) => {
                setDestinationId(id);
                setActiveStepIndex(0);
              }}
            />

            {/* Accessibility Toggle */}
            <label
              className={`accessibility-toggle-row ${accessibleOnly ? 'active' : ''}`}
              htmlFor="acc-toggle"
            >
              <div className="acc-label-group">
                <span className="acc-icon" aria-hidden="true">♿</span>
                <div>
                  <span className="acc-text-main">{t.wheelchairFriendly}</span>
                  <div className="acc-text-sub">Avoids stairs; strictly routes through elevators &amp; ramps</div>
                </div>
              </div>
              <div className="switch">
                <input
                  type="checkbox"
                  id="acc-toggle"
                  checked={accessibleOnly}
                  onChange={(e) => setAccessibleOnly(e.target.checked)}
                />
                <span className="slider" />
              </div>
            </label>

            {/* Start Navigation Action Button */}
            <div style={{ marginTop: '18px' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', minHeight: '48px', fontSize: '15px' }}
                onClick={() => {
                  const navElem = document.getElementById('navigation-view');
                  if (navElem) {
                    navElem.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                🚀 {t.startNavigation}
              </button>
            </div>
          </section>

          {/* Step-by-Step Directions in sidebar for desktop */}
          {route && (
            <div className="desktop-directions-block" style={{ marginTop: '4px' }}>
              <DirectionsPanel
                route={route}
                activeFloor={activeFloor}
                activeStepIndex={activeStepIndex}
                onSelectFloor={(floorId) => setActiveFloor(floorId)}
                onStepChange={handleStepChange}
                t={t}
              />
            </div>
          )}
        </div>

        {/* Right Column: SCET Guide Assistant & Interactive Floor Map */}
        <div className="desktop-split-main" id="navigation-view">
          <ScetGuide
            steps={route?.steps || []}
            floorSegments={route?.floorSegments || []}
            startNode={startNode}
            targetNode={destinationNode}
            activeStepIndex={activeStepIndex}
            selectedFloor={activeFloor}
            hasRoute={Boolean(route)}
            isAlreadyAtDestination={isAlreadyAtDestination}
            totalDistanceMeters={route?.totalDistanceMeters || 0}
            estimatedTimeFormatted={route?.estimatedTimeFormatted || ''}
            onStepChange={handleStepChange}
            onSelectFloor={handleSelectFloorSegment}
            lang={lang}
            t={t}
          />

          {route ? (
            <section className="card-panel">
              <div className="card-title-row">
                <span className="card-step-badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-dark)', borderColor: 'var(--color-success-border)' }}>
                  3. Active Walk Route
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="checkpoint-resync-btn"
                    onClick={() => setShowCheckpointScanner(true)}
                    title={t.checkpointHint}
                  >
                    📷 {t.scanCheckpoint}
                  </button>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-brand-navy)' }}>
                    {route.startNode.name} → {route.destinationNode.name}
                  </span>
                </div>
              </div>

              {/* Mid-Route Checkpoint Re-Sync Feedback Banner */}
              {resyncNotice && (
                <div
                  className={`checkpoint-resync-banner ${resyncNotice.type}`}
                  role="status"
                  aria-live="polite"
                >
                  <span>
                    {resyncNotice.type === 'on-route'
                      ? '✅'
                      : resyncNotice.type === 'off-route'
                      ? '🔄'
                      : '⚠️'}{' '}
                    {resyncNotice.message}
                  </span>
                  <button
                    type="button"
                    className="checkpoint-resync-dismiss"
                    onClick={() => setResyncNotice(null)}
                    aria-label="Dismiss notice"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Valid-Only Route Distance / Time & Floor Segments Bar */}
              {(hasValidDistance || hasValidTime || route.floorSegments.length > 0 || stepEstimator.supported) && (
                <div className="route-overview-strip">
                  {(hasValidDistance || hasValidTime || stepEstimator.supported) && (
                    <div className="route-metrics-badges">
                      {hasValidDistance && (
                        <span className="route-metric-pill">
                          📏 {route.totalDistanceMeters}m
                        </span>
                      )}
                      {hasValidTime && (
                        <span className="route-metric-pill">
                          ⏱️ {route.estimatedTimeFormatted}
                        </span>
                      )}
                      {stepEstimator.supported && (
                        <button
                          type="button"
                          className={`step-estimator-badge ${stepEstimatorEnabled ? 'active' : ''}`}
                          onClick={async () => {
                            if (!stepEstimatorEnabled) {
                              await stepEstimator.requestPermission();
                              setStepEstimatorEnabled(true);
                            } else {
                              setStepEstimatorEnabled(false);
                            }
                          }}
                          title="Motion step count is estimated between QR checkpoint scans"
                        >
                          {stepEstimatorEnabled
                            ? `👣 ~${stepEstimator.stepsCount} steps (~${stepEstimator.estimatedMeters.toFixed(0)}m est. between QR scans)`
                            : '👣 Enable Step Estimator (est. between QR scans)'}
                        </button>
                      )}
                    </div>
                  )}
                  {route.floorSegments.length > 0 && (
                    <div className="floor-segments-row" aria-label="Floor-wise route segments">
                      {route.floorSegments.map((seg, idx) => (
                        <button
                          key={`map-seg-${seg.floor}-${idx}`}
                          type="button"
                          className={`floor-segment-chip ${seg.floor === activeFloor ? 'active' : ''}`}
                          onClick={() => handleSelectFloorSegment(seg.floor)}
                        >
                          <span>{formatFloorName(seg.floor)}</span>
                          {seg.distanceMeters > 0 && (
                            <span className="floor-segment-dist">{seg.distanceMeters}m</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Multi-Floor Selector Tabs */}
              <FloorSelector
                floors={floors}
                activeFloor={activeFloor}
                routeFloors={route.floorsTraversed}
                onSelectFloor={(floorId) => setActiveFloor(floorId)}
              />

              {/* Interactive SVG Floor Map */}
              <FloorMap
                floor={activeFloor}
                floorName={floors.find((f) => f.id === activeFloor)?.name || `Floor ${activeFloor}`}
                path={path}
                startNodeId={startId}
                destinationNodeId={destinationId}
                activeStepNodeId={route.steps[activeStepIndex]?.toNode.id}
                nodes={nodes}
                edges={edges}
                onSelectNode={(nodeId) => {
                  const node = getNode(nodeId, nodes);
                  if (node && (node.type === 'room' || node.type === 'lab' || node.type === 'office')) {
                    setDestinationId(node.id);
                    setActiveStepIndex(0);
                  }
                }}
              />

              {/* Mobile View Directions Panel */}
              <div className="mobile-only-directions" style={{ marginTop: '16px' }}>
                <DirectionsPanel
                  route={route}
                  activeFloor={activeFloor}
                  activeStepIndex={activeStepIndex}
                  onSelectFloor={(floorId) => setActiveFloor(floorId)}
                  onStepChange={handleStepChange}
                  t={t}
                />
              </div>

              {/* Link to Dedicated Navigation HUD */}
              <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <Link
                  href={`/navigation?node=${encodeURIComponent(startId)}&to=${encodeURIComponent(destinationId)}${accessibleOnly ? '&accessible=1' : ''}`}
                  className="btn-secondary"
                  style={{ flex: 1, minHeight: '44px' }}
                >
                  📱 Open Full-Screen Guidance HUD
                </Link>
                <Link
                  href={`/verify?target=${encodeURIComponent(destinationId)}`}
                  className="btn-primary"
                  style={{ flex: 1, minHeight: '44px' }}
                >
                  ✅ Verify Arrival at Room
                </Link>
              </div>
            </section>
          ) : isAlreadyAtDestination ? (
            <section
              className="card-panel"
              style={{
                textAlign: 'center',
                padding: '48px 20px',
                backgroundColor: 'var(--color-success-bg)',
                borderColor: 'var(--color-success-border)',
              }}
            >
              <span style={{ fontSize: '36px' }} aria-hidden="true">🎯</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-success-dark)', marginTop: '12px' }}>
                You are already at your destination!
              </h3>
              <p style={{ fontSize: '13px', color: '#166534', marginTop: '6px' }}>
                Your current checkpoint <strong>{startNode?.name}</strong> matches your selected room.
              </p>
              <div style={{ marginTop: '20px' }}>
                <Link
                  href={`/verify?target=${encodeURIComponent(destinationId)}`}
                  className="btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  ✅ Verify Destination QR Code
                </Link>
              </div>
            </section>
          ) : (
            <section
              className="card-panel"
              style={{
                textAlign: 'center',
                padding: '48px 20px',
                backgroundColor: 'var(--color-warning-bg)',
                borderColor: 'var(--color-warning-border)',
              }}
            >
              <span style={{ fontSize: '36px' }} aria-hidden="true">🚧</span>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-warning-dark)', marginTop: '12px' }}>
                No Walkable Path Found
              </h3>
              <p style={{ fontSize: '13px', color: '#92400e', marginTop: '6px', maxWidth: '440px', margin: '6px auto 0 auto' }}>
                {accessibleOnly
                  ? 'No wheelchair-accessible path exists between these points without stairs. Try turning off "Wheelchair Accessible" if you are able to use stairs.'
                  : 'These two campus locations are not connected in the current floor graph.'}
              </p>
            </section>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar — Direct link to destination verification on mobile */}
      <div className="bottom-nav-bar">
        <div className="nav-bar-inner">
          <Link
            href={`/verify?target=${encodeURIComponent(destinationId)}`}
            className="btn-primary"
            style={{ width: '100%', textDecoration: 'none' }}
          >
            ✅ I&apos;ve Arrived · Verify Destination QR
          </Link>
        </div>
      </div>

      {/* Mid-Route Checkpoint QR Scanner Modal */}
      {showCheckpointScanner && (
        <Scanner
          title={t.scanCheckpoint}
          helperText={t.checkpointHint}
          onScan={handleCheckpointScan}
          onClose={() => setShowCheckpointScanner(false)}
        />
      )}

      {/* Footer & Disclaimer */}
      <footer className="app-footer">
        <p>
          <strong>SCET Mapp</strong> · Suryodaya College of Engineering &amp; Technology, Nagpur.
        </p>
        <p style={{ marginTop: '4px' }}>
          Entrance QR codes open this site directly with your starting checkpoint set. In-app camera scanning is used only at your destination room to verify arrival.
        </p>
        <p style={{ marginTop: '10px' }}>
          <Link href="/admin/qr" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
            🖨️ Admin: Generate &amp; Print QR Checkpoint Signage
          </Link>
        </p>
      </footer>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="app-container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 600 }}>Loading SCET Mapp...</p>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
