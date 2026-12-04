'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

const METERS_PER_STEP = 0.7;
const STEP_PEAK_THRESHOLD = 1.6; // m/s^2 above gravity baseline
const MIN_STEP_INTERVAL_MS = 320;
const GRAVITY_BASELINE = 9.81;

interface DeviceMotionEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function useStepEstimator(enabled: boolean): {
  stepsCount: number;
  estimatedMeters: number;
  supported: boolean;
  permissionDenied: boolean;
  reset: () => void;
  requestPermission: () => Promise<void>;
} {
  const [stepsCount, setStepsCount] = useState(0);
  const [supported, setSupported] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const lastStepTimestampRef = useRef<number>(0);
  const prevDeltaRef = useRef<number>(0);
  const wasAboveThresholdRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hasDeviceMotion = 'DeviceMotionEvent' in window;
    setSupported(hasDeviceMotion);

    if (hasDeviceMotion) {
      const dme = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
      if (typeof dme?.requestPermission !== 'function') {
        // Non-iOS browsers do not require explicit permission prompt
        setPermissionGranted(true);
      }
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSupported(false);
      return;
    }

    const dme = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    if (typeof dme?.requestPermission === 'function') {
      try {
        const result = await dme.requestPermission();
        if (result === 'granted') {
          setPermissionGranted(true);
          setPermissionDenied(false);
        } else {
          setPermissionGranted(false);
          setPermissionDenied(true);
        }
      } catch {
        setPermissionGranted(false);
        setPermissionDenied(true);
      }
    } else {
      setPermissionGranted(true);
      setPermissionDenied(false);
    }
  }, []);

  const reset = useCallback(() => {
    setStepsCount(0);
    lastStepTimestampRef.current = 0;
    prevDeltaRef.current = 0;
    wasAboveThresholdRef.current = false;
  }, []);

  useEffect(() => {
    if (!enabled || !supported || !permissionGranted || typeof window === 'undefined') {
      return;
    }

    const handleMotion = (event: DeviceMotionEvent) => {
      // Prefer linear acceleration (without gravity) when available
      const lin = event.acceleration;
      const withG = event.accelerationIncludingGravity;

      let delta = 0;
      if (lin && lin.x !== null && lin.y !== null && lin.z !== null) {
        delta = Math.sqrt(lin.x * lin.x + lin.y * lin.y + lin.z * lin.z);
      } else if (withG && withG.x !== null && withG.y !== null && withG.z !== null) {
        const mag = Math.sqrt(withG.x * withG.x + withG.y * withG.y + withG.z * withG.z);
        delta = Math.abs(mag - GRAVITY_BASELINE);
      } else {
        return;
      }

      // Smooth signal slightly
      const smoothed = prevDeltaRef.current * 0.4 + delta * 0.6;
      prevDeltaRef.current = smoothed;

      const now = Date.now();
      if (smoothed >= STEP_PEAK_THRESHOLD) {
        if (!wasAboveThresholdRef.current && now - lastStepTimestampRef.current >= MIN_STEP_INTERVAL_MS) {
          wasAboveThresholdRef.current = true;
          lastStepTimestampRef.current = now;
          setStepsCount((prev) => prev + 1);
        }
      } else if (smoothed < STEP_PEAK_THRESHOLD * 0.6) {
        wasAboveThresholdRef.current = false;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [enabled, supported, permissionGranted]);

  return {
    stepsCount,
    estimatedMeters: Math.round(stepsCount * METERS_PER_STEP * 10) / 10,
    supported,
    permissionDenied,
    reset,
    requestPermission,
  };
}
