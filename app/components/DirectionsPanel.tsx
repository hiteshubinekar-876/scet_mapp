'use client';

import { RouteDetails, NavigationStep } from '../../lib/navigation';
import { useLanguage, translations } from '../../lib/i18n';

interface DirectionsPanelProps {
  route: RouteDetails;
  activeFloor: number;
  activeStepIndex?: number;
  onSelectFloor?: (floor: number) => void;
  onStepChange?: (stepIndex: number) => void;
  t?: (typeof translations)['en'];
}

function formatFloorShort(floor: number): string {
  if (floor === 0) return 'Ground Floor';
  if (floor === 1) return 'First Floor';
  if (floor === 2) return 'Second Floor';
  return `Floor ${floor}`;
}

export default function DirectionsPanel({
  route,
  activeFloor,
  activeStepIndex = 0,
  onSelectFloor,
  onStepChange,
  t: propT,
}: DirectionsPanelProps) {
  const hook = useLanguage();
  const t = propT ?? hook.t;
  const totalSteps = route.steps.length;
  const clampedStepIndex = totalSteps > 0 ? Math.min(Math.max(activeStepIndex, 0), totalSteps - 1) : 0;
  const currentStep = route.steps[clampedStepIndex];

  const hasValidDistance = route.totalDistanceMeters > 0;
  const hasValidTime = route.estimatedTimeSeconds > 0 && Boolean(route.estimatedTimeFormatted);

  const goToStep = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= totalSteps) return;
    const targetStep = route.steps[nextIndex];
    if (onStepChange) {
      onStepChange(nextIndex);
    }
    if (onSelectFloor && targetStep) {
      onSelectFloor(targetStep.toNode.floor);
    }
  };

  return (
    <div className="directions-panel" role="region" aria-label="Step-by-step navigation instructions">
      <div className="directions-header">
        {/* Route Stats Summary (only render distance/time when valid > 0) */}
        <div className="directions-summary">
          {hasValidDistance && (
            <>
              <div className="stat-item">
                <span className="stat-value">{route.totalDistanceMeters}m</span>
                <span className="stat-label">{t.distanceLabel}</span>
              </div>
              <div className="stat-divider" aria-hidden="true" />
            </>
          )}
          {hasValidTime && (
            <>
              <div className="stat-item">
                <span className="stat-value">{route.estimatedTimeFormatted}</span>
                <span className="stat-label">{t.estTimeLabel}</span>
              </div>
              <div className="stat-divider" aria-hidden="true" />
            </>
          )}
          <div className="stat-item">
            <span className="stat-value">{route.floorsTraversed.length}</span>
            <span className="stat-label">Floor{route.floorsTraversed.length > 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Floor-wise Route Segments */}
        {route.floorSegments.length > 0 && (
          <div className="floor-segments-row" aria-label="Route segments by floor">
            {route.floorSegments.map((seg, idx) => {
              const isSegActive = seg.floor === activeFloor;
              return (
                <button
                  key={`${seg.floor}-${idx}`}
                  type="button"
                  className={`floor-segment-chip ${isSegActive ? 'active' : ''}`}
                  onClick={() => {
                    if (onSelectFloor) {
                      onSelectFloor(seg.floor);
                    }
                    if (onStepChange) {
                      const firstStepOnFloor = route.steps.findIndex(
                        (s) => s.toNode.floor === seg.floor || s.fromNode.floor === seg.floor
                      );
                      if (firstStepOnFloor >= 0) {
                        onStepChange(firstStepOnFloor);
                      }
                    }
                  }}
                >
                  <span>{formatFloorShort(seg.floor)}</span>
                  {seg.distanceMeters > 0 && (
                    <span className="floor-segment-dist">{seg.distanceMeters}m</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Floor Transition Banner if route traverses multiple levels */}
        {route.hasFloorTransitions && (
          <div className="floor-transition-notice">
            <span className="notice-icon" aria-hidden="true">🔄</span>
            <span>
              Multi-floor route:{' '}
              {route.floorsTraversed.map((f) => `Floor ${f}`).join(' → ')}.
              Use Next Step to follow floor transitions automatically.
            </span>
          </div>
        )}
      </div>

      {/* Previous Step / Next Step Controls */}
      {totalSteps > 0 && (
        <div className="step-nav-controls" aria-label="Step navigation controls">
          <div className="step-nav-status">
            <span className="step-nav-counter">
              Step {clampedStepIndex + 1} of {totalSteps}
            </span>
            {currentStep && (
              <span className="step-nav-preview">
                {currentStep.instruction}
              </span>
            )}
          </div>
          <div className="step-nav-buttons">
            <button
              type="button"
              className="step-nav-btn"
              disabled={clampedStepIndex === 0}
              onClick={() => goToStep(clampedStepIndex - 1)}
              aria-label={t.previousStep}
            >
              ← {t.previousStep}
            </button>
            <button
              type="button"
              className="step-nav-btn primary"
              disabled={clampedStepIndex >= totalSteps - 1}
              onClick={() => goToStep(clampedStepIndex + 1)}
              aria-label={t.nextStep}
            >
              {t.nextStep} →
            </button>
          </div>
        </div>
      )}

      {/* Step by Step Direction List */}
      <div className="steps-list-wrapper">
        <h3 className="steps-title">Step-by-Step Guidance</h3>
        <ol className="steps-list">
          {route.steps.map((step: NavigationStep, idx: number) => {
            const isFloorTransition = Boolean(step.floorChange);
            const isRelevantToActiveFloor =
              step.fromNode.floor === activeFloor || step.toNode.floor === activeFloor;
            const isActiveStep = idx === clampedStepIndex;

            return (
              <li
                key={step.id}
                className={`step-item ${isFloorTransition ? 'step-transition' : ''} ${
                  isRelevantToActiveFloor ? 'step-current-floor' : ''
                } ${isActiveStep ? 'step-active' : ''}`}
                onClick={() => goToStep(idx)}
                role="button"
                tabIndex={0}
                aria-current={isActiveStep ? 'step' : undefined}
                aria-label={`Step ${step.index}: ${step.instruction}.${
                  step.distanceMeters > 0 ? ` Distance ${step.distanceMeters} meters.` : ''
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    goToStep(idx);
                  }
                }}
              >
                <div className="step-icon-wrapper">
                  <div className="step-icon-box" aria-hidden="true">
                    {step.icon === 'start'
                      ? '🟢'
                      : step.icon === 'lift'
                      ? '🛗'
                      : step.icon === 'stairs'
                      ? '🪜'
                      : step.icon === 'arrive'
                      ? '🎯'
                      : '🚶'}
                  </div>
                  <span className="step-num">{step.index}</span>
                </div>

                <div className="step-content">
                  <p className="step-instruction">{step.instruction}</p>
                  <div className="step-meta">
                    {step.distanceMeters > 0 && (
                      <span className="step-dist">~{step.distanceMeters} meters</span>
                    )}
                    {step.floorChange ? (
                      <span className="step-floor-badge alert">
                        Floor Change: {step.floorChange.from} → {step.floorChange.to}
                      </span>
                    ) : (
                      <span className="step-floor-badge">Floor {step.toNode.floor}</span>
                    )}
                    {isActiveStep && (
                      <span className="step-active-pill">Current</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
