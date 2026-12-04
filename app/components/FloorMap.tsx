'use client';

import { useMemo, useState } from 'react';
import { Node, Edge, getNode } from '../../lib/graph';

interface FloorMapProps {
  floor: number;
  floorName?: string;
  path: string[];
  startNodeId: string;
  destinationNodeId: string;
  activeStepNodeId?: string;
  nodes: Node[];
  edges: Edge[];
  onSelectNode?: (nodeId: string) => void;
}

type RoomCategory = 'classroom' | 'lab' | 'office' | 'common' | 'toilet';

const CATEGORY_STYLE: Record<RoomCategory, { fill: string; stroke: string; text: string }> = {
  classroom: { fill: '#ede9fe', stroke: '#8b5cf6', text: '#5b21b6' },
  lab: { fill: '#fef3c7', stroke: '#f59e0b', text: '#92400e' },
  office: { fill: '#fce7f3', stroke: '#ec4899', text: '#9d174d' },
  common: { fill: '#dcfce7', stroke: '#22c55e', text: '#166534' },
  toilet: { fill: '#e0f2fe', stroke: '#0284c7', text: '#075985' },
};

interface RoomBlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sublabel?: string;
  category: RoomCategory;
}

function RoomBlock({ x, y, w, h, label, sublabel, category }: RoomBlockProps) {
  const style = CATEGORY_STYLE[category];
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={1.3}
      />
      <text
        x={cx}
        y={sublabel ? cy - 2 : cy + 3}
        fontSize="7.5"
        fontWeight="700"
        textAnchor="middle"
        fill={style.text}
        style={{ pointerEvents: 'none' }}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={cx}
          y={cy + 7}
          fontSize="6.5"
          fontWeight="600"
          textAnchor="middle"
          fill={style.text}
          opacity={0.85}
          style={{ pointerEvents: 'none' }}
        >
          {sublabel}
        </text>
      )}
    </g>
  );
}

function GroundFloorArchitecture() {
  return (
    <g aria-hidden="true">
      {/* Outer Campus Grounds: Road & Entry Gate at Bottom */}
      <rect x="14" y="398" width="512" height="26" rx="4" fill="#334155" />
      <line x1="22" y1="411" x2="518" y2="411" stroke="#f8fafc" strokeWidth="1.5" strokeDasharray="10 8" opacity="0.7" />
      <text x="110" y="414" fontSize="7.5" fontWeight="700" fill="#e2e8f0" textAnchor="middle">
        CAMPUS APPROACH ROAD
      </text>
      <text x="415" y="414" fontSize="7.5" fontWeight="700" fill="#e2e8f0" textAnchor="middle">
        MAIN ENTRY ROAD
      </text>

      {/* Parking & Garden Strips */}
      <rect x="26" y="376" width="145" height="20" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
      <text x="98.5" y="389" fontSize="6.8" fontWeight="700" fill="#475569" textAnchor="middle">
        STUDENT / STAFF PARKING
      </text>
      <rect x="330" y="376" width="184" height="20" rx="4" fill="#dcfce7" stroke="#22c55e" strokeWidth="1" />
      <text x="422" y="389" fontSize="6.8" fontWeight="700" fill="#166534" textAnchor="middle">
        LAWN &amp; GARDEN
      </text>

      {/* Entry Gate Bay */}
      <rect x="215" y="378" width="70" height="22" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
      <text x="250" y="387" fontSize="6.5" fontWeight="800" fill="#1e40af" textAnchor="middle">
        ENTRY GATE
      </text>

      {/* Main Building Outer Perimeter */}
      <rect x="32" y="42" width="476" height="332" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />

      {/* Corridors (#f1f5f9 with subtle dashed centerlines) */}
      <path
        d="M 55 325 L 480 325 M 125 95 L 125 325 M 270 145 L 270 325 M 365 145 L 365 325 M 125 145 L 365 145"
        stroke="#f1f5f9"
        strokeWidth="26"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 55 325 L 480 325 M 125 95 L 125 325 M 270 145 L 270 325 M 365 145 L 365 325 M 125 145 L 365 145"
        stroke="#94a3b8"
        strokeWidth="1.2"
        strokeDasharray="5 5"
        fill="none"
        opacity="0.7"
      />

      {/* Central Bappa Murti Courtyard */}
      <rect x="148" y="222" width="108" height="84" rx="8" fill="#f0fdf4" stroke="#86efac" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="202" cy="258" r="14" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <text x="202" y="262" fontSize="11" textAnchor="middle">🙏</text>
      <text x="202" y="284" fontSize="7.5" fontWeight="800" fill="#166534" textAnchor="middle">
        BAPPA MURTI
      </text>
      <text x="202" y="294" fontSize="6.5" fontWeight="600" fill="#15803d" textAnchor="middle">
        Central Courtyard
      </text>

      {/* Center Atrium: Sports & Staff Block */}
      <RoomBlock x={165} y={158} w={90} h={32} label="SPORTS ROOM" category="common" />
      <RoomBlock x={165} y={192} w={90} h={26} label="STAFF / DEPT" category="office" />

      {/* North Wing: Book Shop, Library, Canteen */}
      <RoomBlock x={42} y={48} w={106} h={44} label="BOOK SHOP" category="common" />
      <RoomBlock x={154} y={48} w={142} h={84} label="CENTRAL LIBRARY" sublabel="Reading & Digital" category="common" />
      <RoomBlock x={320} y={48} w={144} h={44} label="CANTEEN" sublabel="Refreshments" category="common" />

      {/* West Wing: Labs, Staff Room, GCR, Stairs, Washrooms */}
      <RoomBlock x={40} y={102} w={68} h={48} label="ELEC. LAB" category="lab" />
      <RoomBlock x={40} y={156} w={68} h={34} label="STAFF ROOM" category="office" />
      <RoomBlock x={40} y={194} w={68} h={30} label="G.C.R." sublabel="Common" category="common" />
      <RoomBlock x={40} y={252} w={68} h={28} label="WASHROOM" category="toilet" />
      <RoomBlock x={60} y={284} w={68} h={28} label="COMM. LAB" category="lab" />

      {/* South Wing: Trust, Admin, Principal, Reception, CSE Lab, Main Lab */}
      <RoomBlock x={42} y={338} w={66} h={32} label="TRUST OFFICE" category="office" />
      <RoomBlock x={114} y={338} w={70} h={32} label="ADMIN OFFICE" category="office" />
      <RoomBlock x={190} y={338} w={54} h={32} label="PRINCIPAL" category="office" />
      <RoomBlock x={248} y={338} w={50} h={32} label="RECEPTION" category="office" />
      <RoomBlock x={304} y={338} w={74} h={32} label="CSE LAB" category="lab" />
      <RoomBlock x={384} y={338} w={102} h={32} label="MAIN LAB" category="lab" />

      {/* East Wing: Chem Lab, Graphics Lab, Auto Lab, Design Lab, Stairs & Lift */}
      <RoomBlock x={372} y={102} w={116} h={46} label="CHEM. LAB" category="lab" />
      <RoomBlock x={376} y={154} w={62} h={40} label="GRAPHICS" category="lab" />
      <RoomBlock x={442} y={154} w={60} h={40} label="AUTO LAB" category="lab" />
      <RoomBlock x={372} y={198} w={64} h={38} label="DESIGN LAB" category="lab" />
    </g>
  );
}

function FirstFloorArchitecture() {
  return (
    <g aria-hidden="true">
      {/* Main Building Outer Perimeter */}
      <rect x="32" y="42" width="476" height="352" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />

      {/* Department Banner */}
      <text x="270" y="57" fontSize="8" fontWeight="800" fill="#475569" textAnchor="middle" letterSpacing="0.5">
        FIRST FLOOR — DEPARTMENT OF CIVIL ENGINEERING
      </text>

      {/* Corridors (#f1f5f9 with subtle dashed centerlines) */}
      <path
        d="M 155 145 L 275 145 L 275 275 L 445 275 M 155 145 L 155 315 L 275 275"
        stroke="#f1f5f9"
        strokeWidth="26"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 155 145 L 275 145 L 275 275 L 445 275 M 155 145 L 155 315"
        stroke="#94a3b8"
        strokeWidth="1.2"
        strokeDasharray="5 5"
        fill="none"
        opacity="0.7"
      />

      {/* Architectural Corridor Width Labels */}
      <text x="215" y="159" fontSize="6" fontWeight="700" fill="#64748b" textAnchor="middle">
        3.00m CORRIDOR
      </text>
      <text x="280" y="218" fontSize="6" fontWeight="700" fill="#64748b" textAnchor="middle" transform="rotate(-90 280 218)">
        4.50m CORRIDOR
      </text>

      {/* Central OPEN TO SKY Courtyards */}
      <rect x="172" y="182" width="84" height="72" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
      <line x1="172" y1="182" x2="256" y2="254" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="256" y1="182" x2="172" y2="254" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
      <text x="214" y="216" fontSize="7" fontWeight="800" fill="#64748b" textAnchor="middle">
        OPEN TO SKY
      </text>
      <text x="214" y="226" fontSize="6" fontWeight="600" fill="#94a3b8" textAnchor="middle">
        Courtyard
      </text>

      {/* West Wing: F-16..F-18, F-21 */}
      <RoomBlock x={42} y={82} w={108} h={60} label="F-21" sublabel="Engg Mechanics Lab" category="lab" />
      <RoomBlock x={42} y={156} w={108} h={56} label="F-18" sublabel="Structural Analysis Lab" category="lab" />
      <RoomBlock x={42} y={216} w={108} h={56} label="F-17" sublabel="Surveying Lab" category="lab" />
      <RoomBlock x={42} y={276} w={108} h={60} label="F-16" sublabel="Geotech Lab" category="lab" />

      {/* North-Center: F-20 & F-19 Classrooms */}
      <RoomBlock x={156} y={66} w={92} h={44} label="F-20" sublabel="Class Room [CE]" category="classroom" />
      <RoomBlock x={156} y={114} w={92} h={42} label="F-19" sublabel="Class Room [CE]" category="classroom" />

      {/* East Wing: F-22..F-26 */}
      <RoomBlock x={304} y={68} w={184} h={66} label="F-22" sublabel="Concrete Tech &amp; Transport Lab" category="lab" />
      <RoomBlock x={300} y={144} w={74} h={58} label="F-24" sublabel="Civil HOD &amp; Office" category="office" />
      <RoomBlock x={380} y={144} w={108} h={58} label="F-23" sublabel="Engg Geology Lab" category="lab" />
      <RoomBlock x={300} y={212} w={74} h={58} label="F-25" sublabel="Class Room [CE]" category="classroom" />
      <RoomBlock x={380} y={212} w={108} h={58} label="F-26" sublabel="Environmental Lab" category="lab" />

      {/* SE Toilets: F-27 & F-28 */}
      <RoomBlock x={346} y={322} w={100} h={30} label="F-27: BOYS TOILET" category="toilet" />
      <RoomBlock x={346} y={356} w={100} h={30} label="F-28: GIRLS TOILET" category="toilet" />
    </g>
  );
}

function SecondFloorArchitecture() {
  return (
    <g aria-hidden="true">
      {/* Main Building Outer Perimeter */}
      <rect x="32" y="38" width="476" height="360" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />

      {/* Corridors (#f1f5f9 with subtle dashed centerlines) */}
      <path
        d="M 160 130 L 390 130 M 285 130 L 285 335 M 100 335 L 470 335 M 285 265 L 405 265"
        stroke="#f1f5f9"
        strokeWidth="24"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 160 130 L 390 130 M 285 130 L 285 335 M 100 335 L 470 335 M 285 265 L 405 265"
        stroke="#94a3b8"
        strokeWidth="1.2"
        strokeDasharray="5 5"
        fill="none"
        opacity="0.7"
      />

      {/* Central OPEN TO SKY Courtyard */}
      <rect x="148" y="184" width="108" height="82" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
      <line x1="148" y1="184" x2="256" y2="266" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="256" y1="184" x2="148" y2="266" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
      <text x="202" y="222" fontSize="7.2" fontWeight="800" fill="#64748b" textAnchor="middle">
        OPEN TO SKY
      </text>
      <text x="202" y="232" fontSize="6" fontWeight="600" fill="#94a3b8" textAnchor="middle">
        Courtyard
      </text>

      {/* NW: S-20 & S-19 Seminar Hall */}
      <RoomBlock x={42} y={48} w={184} h={52} label="S-20" sublabel="Adv. Digital System &amp; Project Lab" category="lab" />
      <RoomBlock x={42} y={108} w={184} h={64} label="S-19: SEMINAR HALL" category="classroom" />

      {/* NE: S-32 & S-33 Toilets */}
      <RoomBlock x={436} y={54} w={62} h={34} label="S-32" sublabel="Gents" category="toilet" />
      <RoomBlock x={436} y={94} w={62} h={34} label="S-33" sublabel="Ladies" category="toilet" />

      {/* East-Center: S-34..S-37 */}
      <RoomBlock x={312} y={146} w={80} h={52} label="S-35" sublabel="Class Room" category="classroom" />
      <RoomBlock x={398} y={146} w={102} h={52} label="S-34: COMP LAB" sublabel="ODPPS &amp; Software" category="lab" />
      <RoomBlock x={312} y={204} w={80} h={50} label="S-37" sublabel="HOD &amp; Dept Office" category="office" />
      <RoomBlock x={398} y={204} w={102} h={50} label="S-36" sublabel="Class Room" category="classroom" />

      {/* South Wing: S-38..S-44 */}
      <RoomBlock x={42} y={286} w={106} h={52} label="S-44" sublabel="TV / Microwave Lab" category="lab" />
      <RoomBlock x={152} y={286} w={102} h={52} label="S-43" sublabel="Microprocessor Lab" category="lab" />
      <RoomBlock x={108} y={352} w={104} h={40} label="S-42" sublabel="Analog &amp; DSP Lab" category="lab" />
      <RoomBlock x={218} y={352} w={94} h={40} label="S-41" sublabel="Comm Electronics" category="lab" />
      <RoomBlock x={304} y={298} w={62} h={50} label="S-40" sublabel="ED &amp; Workshop" category="lab" />
      <RoomBlock x={370} y={298} w={58} h={50} label="S-39" sublabel="Digital / DSP" category="lab" />
      <RoomBlock x={432} y={298} w={68} h={50} label="S-38" sublabel="Class Room" category="classroom" />
    </g>
  );
}

export default function FloorMap({
  floor,
  floorName = `Floor ${floor}`,
  path,
  startNodeId,
  destinationNodeId,
  activeStepNodeId,
  nodes,
  edges,
  onSelectNode,
}: FloorMapProps) {
  const [zoomLevel, setZoomLevel] = useState(1);

  const floorNodes = useMemo(() => nodes.filter((n) => n.floor === floor), [nodes, floor]);

  const pathNodes = useMemo(
    () => path.map((id) => getNode(id, nodes)).filter((n): n is Node => n !== undefined),
    [path, nodes]
  );

  // Active route segments on this floor + directional arrow markers
  const { routePolyline, routeArrows } = useMemo(() => {
    if (!pathNodes || pathNodes.length < 2) {
      return { routePolyline: '', routeArrows: [] as Array<{ x: number; y: number; angle: number }> };
    }
    const segments: string[] = [];
    const arrows: Array<{ x: number; y: number; angle: number }> = [];

    for (let i = 0; i < pathNodes.length - 1; i++) {
      const from = pathNodes[i];
      const to = pathNodes[i + 1];
      if (from.floor === floor && to.floor === floor) {
        segments.push(`M ${from.x} ${from.y} L ${to.x} ${to.y}`);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.hypot(dx, dy);
        if (len >= 18) {
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          if (len > 75) {
            arrows.push({ x: from.x + dx * 0.35, y: from.y + dy * 0.35, angle });
            arrows.push({ x: from.x + dx * 0.68, y: from.y + dy * 0.68, angle });
          } else {
            arrows.push({ x: from.x + dx * 0.5, y: from.y + dy * 0.5, angle });
          }
        }
      }
    }
    return { routePolyline: segments.join(' '), routeArrows: arrows };
  }, [pathNodes, floor]);

  const floorCorridorEdges = useMemo(() => {
    return edges.filter((e) => {
      const aNode = getNode(e.a, nodes);
      const bNode = getNode(e.b, nodes);
      return aNode && bNode && aNode.floor === floor && bNode.floor === floor;
    });
  }, [edges, nodes, floor]);

  const viewBox = useMemo(() => {
    const baseW = 540;
    const baseH = 430;
    const w = baseW / zoomLevel;
    const h = baseH / zoomLevel;
    const x = (baseW - w) / 2;
    const y = (baseH - h) / 2;
    return `${x} ${y} ${w} ${h}`;
  }, [zoomLevel]);

  const radarNodeId = activeStepNodeId || startNodeId;

  return (
    <div className="floor-map-wrapper">
      {/* Floor Map Header */}
      <div className="floor-map-header">
        <div className="floor-title">
          <span className="floor-badge">{floor === 0 ? 'Ground' : `Level ${floor}`}</span>
          <span className="floor-name">{floorName} — SCET Blueprint</span>
        </div>
        <span className="demo-badge">⚠️ DEMO MAP (Unsurveyed)</span>
      </div>

      {/* SVG Container with Zoom Controls Overlay */}
      <div className="floor-svg-container">
        <div className="map-controls-overlay" role="toolbar" aria-label="Map zoom controls">
          <button
            type="button"
            className="map-control-btn"
            onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.0))}
            aria-label="Zoom in"
            title="Zoom in"
          >
            ➕
          </button>
          <button
            type="button"
            className="map-control-btn"
            onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
            aria-label="Zoom out"
            title="Zoom out"
          >
            ➖
          </button>
          {zoomLevel !== 1 && (
            <button
              type="button"
              className="map-control-btn"
              onClick={() => setZoomLevel(1)}
              aria-label="Reset zoom"
              title="Reset view"
              style={{ fontSize: '11px', fontWeight: 800 }}
            >
              1x
            </button>
          )}
        </div>

        <svg
          className="floor-svg"
          viewBox={viewBox}
          role="img"
          aria-label={`${floorName} architectural floor plan and navigation route`}
        >
          <defs>
            <pattern id="campus-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="0.8" />
            </pattern>

            <filter id="pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.22" />
            </filter>

            <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>

          {/* Subtle Blueprint Background Grid */}
          <rect x="0" y="0" width="540" height="430" fill="#f8fafc" />
          <rect x="0" y="0" width="540" height="430" fill="url(#campus-grid)" />

          {/* Distinct Architectural Floor Plan Per Floor */}
          {floor === 0 && <GroundFloorArchitecture />}
          {floor === 1 && <FirstFloorArchitecture />}
          {floor === 2 && <SecondFloorArchitecture />}

          {/* Dynamic Corridor Edges between mapped nodes */}
          {floorCorridorEdges.map((e, idx) => {
            const a = getNode(e.a, nodes);
            const b = getNode(e.b, nodes);
            if (!a || !b) return null;
            return (
              <line
                key={`edge-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#cbd5e1"
                strokeWidth="3"
                strokeDasharray="3 4"
                strokeLinecap="round"
                opacity="0.45"
              />
            );
          })}

          {/* Compass Rose (N/E/S/W) */}
          <g transform="translate(26, 22)" className="map-compass-rose" aria-hidden="true">
            <circle cx="0" cy="0" r="14" fill="#ffffff" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
            <polygon points="0,-10 3,-2 0,-4 -3,-2" fill="#dc2626" />
            <polygon points="0,10 3,2 0,4 -3,2" fill="#64748b" />
            <text x="0" y="-11" fontSize="6.5" fontWeight="800" textAnchor="middle" fill="#dc2626">N</text>
            <text x="0" y="16" fontSize="5.5" fontWeight="700" textAnchor="middle" fill="#64748b">S</text>
            <text x="11" y="2" fontSize="5.5" fontWeight="700" textAnchor="middle" fill="#64748b">E</text>
            <text x="-11" y="2" fontSize="5.5" fontWeight="700" textAnchor="middle" fill="#64748b">W</text>
          </g>

          {/* ACTIVE ANIMATED ROUTE LINE + DIRECTIONAL ARROWS */}
          {routePolyline && (
            <>
              <path
                d={routePolyline}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.4"
              />
              <path
                d={routePolyline}
                fill="none"
                stroke="url(#route-gradient)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={routePolyline}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="route-animated-dash"
              />
              {/* Directional Chevrons/Arrows oriented along each segment */}
              {routeArrows.map((arrow, idx) => (
                <g
                  key={`arrow-${idx}`}
                  transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.angle})`}
                  style={{ pointerEvents: 'none' }}
                >
                  <path
                    d="M -5 -4.5 L 5 0 L -5 4.5 L -2.5 0 Z"
                    fill="#dc2626"
                    stroke="#ffffff"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </>
          )}

          {/* Nodes, Checkpoints, and Interactive Pins */}
          {floorNodes.map((n) => {
            const isStart = n.id === startNodeId;
            const isDest = n.id === destinationNodeId;
            const isActiveStep = Boolean(activeStepNodeId && n.id === activeStepNodeId);
            const isYouAreHere = n.id === radarNodeId;
            const isOnPath = path.includes(n.id);

            let fillColor = '#64748b';
            let radius = 6.5;
            const strokeColor = '#ffffff';
            let strokeWidth = 2;

            if (isStart) {
              fillColor = '#10b981';
              radius = 12;
              strokeWidth = 3;
            } else if (isDest) {
              fillColor = '#ef4444';
              radius = 12;
              strokeWidth = 3;
            } else if (n.type === 'stairs') {
              fillColor = '#8b5cf6';
              radius = 9.5;
            } else if (n.type === 'lift') {
              fillColor = '#06b6d4';
              radius = 9.5;
            } else if (n.type === 'room') {
              fillColor = isOnPath ? '#2563eb' : '#8b5cf6';
              radius = isOnPath ? 8 : 6.5;
            } else if (n.type === 'lab') {
              fillColor = isOnPath ? '#2563eb' : '#f59e0b';
              radius = isOnPath ? 8 : 6.5;
            } else if (n.type === 'office') {
              fillColor = isOnPath ? '#2563eb' : '#ec4899';
              radius = isOnPath ? 8 : 6.5;
            } else if (n.type === 'restroom') {
              fillColor = '#0284c7';
              radius = 6.5;
            } else if (n.type === 'gate') {
              fillColor = '#10b981';
              radius = 8.5;
            } else if (n.type === 'junction') {
              fillColor = isOnPath ? '#2563eb' : '#cbd5e1';
              radius = isOnPath ? 4.5 : 3;
            }

            return (
              <g
                key={n.id}
                className="map-node-group"
                onClick={() => onSelectNode && onSelectNode(n.id)}
                style={{ cursor: onSelectNode ? 'pointer' : 'default' }}
                role="button"
                tabIndex={0}
                aria-label={`${n.name} (${n.type})`}
              >
                {/* "You Are Here" Radar Pulse Ring */}
                {isYouAreHere && (
                  <>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius + 10}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      className="map-radar-pulse"
                    />
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius + 6}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                      className="map-active-step-ring"
                    />
                  </>
                )}

                {/* Destination / Start outer halo */}
                {(isStart || isDest) && !isYouAreHere && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={radius + 5}
                    fill="none"
                    stroke={isStart ? '#10b981' : '#ef4444'}
                    strokeWidth="2"
                    opacity="0.45"
                  />
                )}

                {/* Active step ring if different from You Are Here */}
                {isActiveStep && !isYouAreHere && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={radius + 7}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    className="map-active-step-ring"
                  />
                )}

                <circle
                  cx={n.x}
                  cy={n.y}
                  r={radius}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  filter="url(#pin-shadow)"
                />

                {isStart && (
                  <text x={n.x} y={n.y + 4} fontSize="10" textAnchor="middle" fill="#ffffff" fontWeight="800">
                    A
                  </text>
                )}
                {isDest && (
                  <text x={n.x} y={n.y + 4} fontSize="10" textAnchor="middle" fill="#ffffff" fontWeight="800">
                    B
                  </text>
                )}

                {n.type === 'stairs' && !isStart && !isDest && (
                  <>
                    <text x={n.x} y={n.y + 3.5} fontSize="9" textAnchor="middle" fill="#ffffff" fontWeight="bold">
                      🪜
                    </text>
                    <g transform={`translate(${n.x - 19}, ${n.y - 23})`} className="map-vc-badge">
                      <rect width="38" height="12" rx="6" fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                      <text x="19" y="8.5" fontSize="7" fontWeight="800" textAnchor="middle" fill="#ffffff">
                        STAIRS
                      </text>
                    </g>
                  </>
                )}

                {n.type === 'lift' && !isStart && !isDest && (
                  <>
                    <text x={n.x} y={n.y + 3.5} fontSize="9" textAnchor="middle" fill="#ffffff" fontWeight="bold">
                      🛗
                    </text>
                    <g transform={`translate(${n.x - 16}, ${n.y - 23})`} className="map-vc-badge">
                      <rect width="32" height="12" rx="6" fill="#0891b2" stroke="#ffffff" strokeWidth="1" />
                      <text x="16" y="8.5" fontSize="7" fontWeight="800" textAnchor="middle" fill="#ffffff">
                        LIFT
                      </text>
                    </g>
                  </>
                )}

                {/* "YOU" badge for current active position */}
                {isYouAreHere && (
                  <g transform={`translate(${n.x - 16}, ${n.y - radius - 17})`} className="map-vc-badge">
                    <rect width="32" height="12" rx="6" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1" />
                    <text x="16" y="8.5" fontSize="6.8" fontWeight="800" textAnchor="middle" fill="#ffffff">
                      YOU
                    </text>
                  </g>
                )}

                {/* Highlight label for Start, Destination, or active path nodes */}
                {(isStart || isDest || (isOnPath && n.type !== 'junction')) && (
                  <text
                    x={n.x}
                    y={n.y > 330 ? n.y + 20 : n.y - 13}
                    fontSize="8.5"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontWeight="800"
                    className="map-label"
                  >
                    {n.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact Category Legend Bar Below SVG */}
      <div className="map-category-legend" aria-label="Map category legend">
        <span className="legend-chip">
          <span className="legend-swatch" style={{ backgroundColor: '#ede9fe', borderColor: '#8b5cf6' }} />
          Classroom
        </span>
        <span className="legend-chip">
          <span className="legend-swatch" style={{ backgroundColor: '#fef3c7', borderColor: '#f59e0b' }} />
          Lab
        </span>
        <span className="legend-chip">
          <span className="legend-swatch" style={{ backgroundColor: '#fce7f3', borderColor: '#ec4899' }} />
          Office
        </span>
        <span className="legend-chip">
          <span className="legend-swatch" style={{ backgroundColor: '#dcfce7', borderColor: '#22c55e' }} />
          Library / Common
        </span>
        <span className="legend-chip">
          <span className="legend-swatch" style={{ backgroundColor: '#e0f2fe', borderColor: '#0284c7' }} />
          Restroom
        </span>
        <span className="legend-chip">
          <span className="legend-dot" style={{ backgroundColor: '#8b5cf6' }} />
          Stairs
        </span>
        <span className="legend-chip">
          <span className="legend-dot" style={{ backgroundColor: '#06b6d4' }} />
          Lift
        </span>
      </div>
    </div>
  );
}
