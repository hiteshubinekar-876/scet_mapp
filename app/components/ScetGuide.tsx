'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Node } from '../../lib/graph';
import { NavigationStep, FloorSegment } from '../../lib/navigation';
import { useLanguage, Language, translations } from '../../lib/i18n';

interface ScetGuideProps {
  steps: NavigationStep[];
  floorSegments: FloorSegment[];
  startNode?: Node;
  targetNode?: Node;
  activeStepIndex: number;
  selectedFloor: number;
  hasRoute: boolean;
  isAlreadyAtDestination?: boolean;
  totalDistanceMeters?: number;
  estimatedTimeFormatted?: string;
  onStepChange?: (index: number) => void;
  onSelectFloor?: (floor: number) => void;
  lang?: Language;
  t?: (typeof translations)['en'];
}

type GuideTopic = 'status' | 'next' | 'floor' | 'summary' | 'verify';

function formatFloorLabel(floor: number): string {
  if (floor === 0) return 'Ground Floor';
  if (floor === 1) return 'First Floor';
  if (floor === 2) return 'Second Floor';
  return `Floor ${floor}`;
}

export default function ScetGuide({
  steps,
  floorSegments,
  startNode,
  targetNode,
  activeStepIndex,
  selectedFloor,
  hasRoute,
  isAlreadyAtDestination = false,
  totalDistanceMeters = 0,
  estimatedTimeFormatted = '',
  onStepChange,
  onSelectFloor,
  lang: propLang,
  t: propT,
}: ScetGuideProps) {
  const hook = useLanguage();
  const activeLang = propLang ?? hook.lang;
  const t = propT ?? hook.t;

  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<GuideTopic>('status');
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const activeStep = steps[activeStepIndex] ?? null;
  const previousStep = activeStepIndex > 0 ? steps[activeStepIndex - 1] : null;

  // Compute predefined, route-grounded guidance message (no external AI/LLM API)
  const primaryGuidance = useMemo(() => {
    if (!targetNode) {
      return {
        headline: t.guideWelcome,
        detail: t.guideSelectDest,
      };
    }

    if (isAlreadyAtDestination) {
      return {
        headline: `You are already at ${targetNode.name}.`,
        detail: 'Scan the destination QR code at the room entrance to confirm your arrival.',
      };
    }

    if (!hasRoute || steps.length === 0) {
      return {
        headline: 'Your destination has been selected.',
        detail: 'No walkable path is available with the current route settings. Try adjusting accessibility or starting checkpoint.',
      };
    }

    if (activeStep) {
      if (activeStep.action === 'stairs') {
        return {
          headline: t.guideStairs,
          detail: `${activeStep.instruction}. Next, you will reach ${formatFloorLabel(activeStep.toNode.floor)}.`,
        };
      }

      if (activeStep.action === 'lift') {
        return {
          headline: t.guideLift,
          detail: `${activeStep.instruction}. Continue once you reach ${formatFloorLabel(activeStep.toNode.floor)}.`,
        };
      }

      if (previousStep && previousStep.floorChange && selectedFloor === activeStep.toNode.floor) {
        return {
          headline: `You are now on the ${formatFloorLabel(selectedFloor)}.`,
          detail: `${t.guideContinue} ${activeStep.instruction}.`,
        };
      }

      if (activeStepIndex === steps.length - 1 || activeStep.action === 'arrive') {
        return {
          headline: t.guideContinue,
          detail: `Final step: ${activeStep.instruction}. Scan the room QR code when you arrive.`,
        };
      }

      if (activeStepIndex === 0) {
        return {
          headline: t.guideRouteReady,
          detail: `${activeStep.instruction} (${formatFloorLabel(activeStep.toNode.floor)}).`,
        };
      }

      return {
        headline: t.guideFollowPath,
        detail: activeStep.instruction,
      };
    }

    return {
      headline: t.guideRouteReady,
      detail: t.guideFollowPath,
    };
  }, [
    targetNode,
    isAlreadyAtDestination,
    hasRoute,
    steps.length,
    activeStep,
    previousStep,
    selectedFloor,
    activeStepIndex,
    t,
  ]);

  const speakGuidance = useCallback(
    (text: string) => {
      if (!speechSupported) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang =
          activeLang === 'hi' ? 'hi-IN' : activeLang === 'mr' ? 'mr-IN' : 'en-IN';
        utterance.rate = 0.98;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on restricted devices
      }
    },
    [speechSupported, activeLang]
  );

  // Speak automatically whenever guidance changes while voice mode is active
  useEffect(() => {
    if (!voiceEnabled || !speechSupported) return;
    speakGuidance(`${primaryGuidance.headline} ${primaryGuidance.detail}`);
  }, [voiceEnabled, speechSupported, primaryGuidance, speakGuidance]);

  // Cancel speech on unmount or when muted
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleVoice = () => {
    if (!speechSupported) return;
    if (voiceEnabled) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
    }
  };

  // Topic-specific predefined helper responses using actual route data
  const topicResponse = useMemo(() => {
    if (selectedTopic === 'status') {
      return null; // Shows primaryGuidance directly
    }

    if (selectedTopic === 'next') {
      if (!hasRoute || steps.length === 0) {
        return 'Welcome to SCET! Select a starting checkpoint and destination to view step-by-step guidance.';
      }
      const nextIdx = Math.min(activeStepIndex + 1, steps.length - 1);
      const next = steps[nextIdx];
      if (activeStepIndex >= steps.length - 1) {
        return `You are on the final step (${steps.length} of ${steps.length}): ${next.instruction}.`;
      }
      return `Up next (Step ${next.index} of ${steps.length}): ${next.instruction}.`;
    }

    if (selectedTopic === 'floor') {
      const floorText = `You are currently viewing the ${formatFloorLabel(selectedFloor)}.`;
      if (floorSegments.length > 1) {
        const segmentList = floorSegments
          .map((seg) =>
            seg.distanceMeters > 0
              ? `${formatFloorLabel(seg.floor)} (${seg.distanceMeters}m)`
              : formatFloorLabel(seg.floor)
          )
          .join(' → ');
        return `${floorText} Route segments: ${segmentList}.`;
      }
      return floorText;
    }

    if (selectedTopic === 'summary') {
      if (!startNode || !targetNode) {
        return 'Select both a starting checkpoint and a destination to see your route summary.';
      }
      if (!hasRoute) {
        return `Start: ${startNode.name} (${formatFloorLabel(startNode.floor)}). Destination: ${targetNode.name} (${formatFloorLabel(targetNode.floor)}).`;
      }
      const statsParts: string[] = [];
      if (totalDistanceMeters > 0) statsParts.push(`${totalDistanceMeters}m total walk`);
      if (estimatedTimeFormatted) statsParts.push(`approx. ${estimatedTimeFormatted}`);
      const statsSuffix = statsParts.length > 0 ? ` (${statsParts.join(', ')})` : '';
      return `Route from ${startNode.name} to ${targetNode.name}: ${steps.length} steps across ${floorSegments.length} floor segment${floorSegments.length > 1 ? 's' : ''}${statsSuffix}.`;
    }

    if (selectedTopic === 'verify') {
      return targetNode
        ? `When you reach ${targetNode.name}, tap "Verify Arrival at Room" and scan the QR code posted at the door.`
        : 'Once you reach your destination, use the Verify Arrival button to scan the room QR code.';
    }

    return null;
  }, [
    selectedTopic,
    hasRoute,
    steps,
    activeStepIndex,
    selectedFloor,
    floorSegments,
    startNode,
    targetNode,
    totalDistanceMeters,
    estimatedTimeFormatted,
  ]);

  return (
    <aside className="scet-guide-wrapper" aria-label="SCET Guide Assistant">
      <div className="scet-guide-card">
        {/* Header Bar */}
        <div className="scet-guide-header">
          <div className="scet-guide-identity">
            <div className="scet-guide-avatar" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L19 5.5V11C19 15.8 16 19.6 12 21.5C8 19.6 5 15.8 5 11V5.5L12 2Z"
                  fill="#ffffff"
                  fillOpacity="0.22"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />
                <circle cx="12" cy="10.5" r="2.6" fill="#ffffff" />
                <path
                  d="M8.5 16C9.4 14.5 10.6 13.8 12 13.8C13.4 13.8 14.6 14.5 15.5 16"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <div className="scet-guide-title-row">
                <span className="scet-guide-name">{t.guideTitle}</span>
                <span className="scet-guide-badge">Assistant</span>
              </div>
              <p className="scet-guide-sub">
                {formatFloorLabel(selectedFloor)}
                {hasRoute && steps.length > 0 ? ` · Step ${activeStepIndex + 1}/${steps.length}` : ''}
              </p>
            </div>
          </div>

          <div className="scet-guide-header-actions">
            {speechSupported && (
              <button
                type="button"
                className={`voice-toggle-btn ${voiceEnabled ? 'active' : ''}`}
                onClick={toggleVoice}
                aria-pressed={voiceEnabled}
                aria-label={voiceEnabled ? t.muteLabel : t.speakLabel}
              >
                <span aria-hidden="true">{voiceEnabled ? '🔊' : '🔇'}</span>
                <span>{voiceEnabled ? t.muteLabel : t.speakLabel}</span>
              </button>
            )}
            <button
              type="button"
              className="scet-guide-toggle"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Minimize SCET Guide' : 'Expand SCET Guide'}
            >
              {isExpanded ? 'Hide' : 'Open'}
            </button>
          </div>
        </div>

        {/* Assistant Body */}
        {isExpanded && (
          <div className="scet-guide-body">
            {/* Live Predefined Message Bubble */}
            <div className="scet-guide-bubble" role="status" aria-live="polite">
              <p className="scet-guide-headline">{primaryGuidance.headline}</p>
              <p className="scet-guide-detail">{primaryGuidance.detail}</p>
              {topicResponse && (
                <div className="scet-guide-topic-reply">
                  {topicResponse}
                </div>
              )}
            </div>

            {/* Quick Interactive Helper Chips */}
            <div className="scet-guide-chips" role="group" aria-label="SCET Guide quick questions">
              <button
                type="button"
                className={`scet-chip-btn ${selectedTopic === 'status' ? 'active' : ''}`}
                onClick={() => setSelectedTopic('status')}
              >
                Current Guidance
              </button>
              <button
                type="button"
                className={`scet-chip-btn ${selectedTopic === 'next' ? 'active' : ''}`}
                onClick={() => setSelectedTopic('next')}
              >
                Next Step
              </button>
              <button
                type="button"
                className={`scet-chip-btn ${selectedTopic === 'floor' ? 'active' : ''}`}
                onClick={() => setSelectedTopic('floor')}
              >
                Floor Info
              </button>
              <button
                type="button"
                className={`scet-chip-btn ${selectedTopic === 'summary' ? 'active' : ''}`}
                onClick={() => setSelectedTopic('summary')}
              >
                Route Summary
              </button>
              <button
                type="button"
                className={`scet-chip-btn ${selectedTopic === 'verify' ? 'active' : ''}`}
                onClick={() => setSelectedTopic('verify')}
              >
                Verify Arrival
              </button>
            </div>

            {/* Quick Step / Floor Sync Actions when route is active */}
            {hasRoute && steps.length > 0 && (
              <div className="scet-guide-quick-actions">
                {onStepChange && (
                  <button
                    type="button"
                    className="scet-guide-action-link"
                    disabled={activeStepIndex >= steps.length - 1}
                    onClick={() => {
                      const nextIdx = Math.min(activeStepIndex + 1, steps.length - 1);
                      onStepChange(nextIdx);
                      setSelectedTopic('status');
                    }}
                  >
                    Advance to Step {Math.min(activeStepIndex + 2, steps.length)} →
                  </button>
                )}
                {onSelectFloor && activeStep && selectedFloor !== activeStep.toNode.floor && (
                  <button
                    type="button"
                    className="scet-guide-action-link"
                    onClick={() => onSelectFloor(activeStep.toNode.floor)}
                  >
                    Switch Map to {formatFloorLabel(activeStep.toNode.floor)}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
