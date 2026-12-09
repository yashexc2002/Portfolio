"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export const MOTION_PERMISSION_STORAGE_KEY = "yo_motion_permission";

const emptySubscribe = () => () => {};

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getMotionCapSnapshot(): "prompt" | "granted" | "denied" | "unsupported" {
  const orientationEvt = window.DeviceOrientationEvent as unknown as
    | PermissionCapableEvent
    | undefined;
  if (!orientationEvt) return "unsupported";
  if (typeof orientationEvt.requestPermission === "function") {
    const hasTouch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches;
    if (!hasTouch) return "unsupported";
    try {
      const saved = localStorage.getItem(MOTION_PERMISSION_STORAGE_KEY);
      if (saved === "granted" || saved === "denied") return saved;
    } catch {
      // Ignore storage failures.
    }
    return "prompt";
  }
  return "granted";
}

export interface LightState {
  lx: number; // normalized 0..1
  ly: number; // normalized 0..1
  targetLx: number;
  targetLy: number;
  vxPx: number;
  vyPx: number;
  lastPointerAt: number;
  lastTiltAt: number;
  isFingerDown: boolean;
  hasTiltInput: boolean;
  width: number;
  height: number;
}

type FrameListener = (state: LightState, now: number) => void;

interface UseLightOptions {
  lerp?: number;
  idleAfterMs?: number;
  shakeThreshold?: number;
  onShake?: () => void;
}

type PermissionCapableEvent = {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export function useLight(options: UseLightOptions = {}) {
  const {
    lerp = 0.12,
    idleAfterMs = 3000,
    shakeThreshold = 12,
    onShake,
  } = options;

  const stateRef = useRef<LightState>({
    lx: 0.56,
    ly: 0.36,
    targetLx: 0.56,
    targetLy: 0.36,
    vxPx: 0,
    vyPx: 0,
    lastPointerAt: 0,
    lastTiltAt: 0,
    isFingerDown: false,
    hasTiltInput: false,
    width: 1280,
    height: 720,
  });

  const frameListenersRef = useRef<Set<FrameListener>>(new Set());
  const onShakeRef = useRef(onShake);
  useEffect(() => {
    onShakeRef.current = onShake;
  }, [onShake]);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
  const motionCap = useSyncExternalStore(
    emptySubscribe,
    getMotionCapSnapshot,
    () => "unsupported",
  );
  const [permissionDecision, setPermissionDecision] = useState<
    "granted" | "denied" | null
  >(null);

  const needsTiltPermission =
    !reducedMotion && permissionDecision === null && motionCap === "prompt";
  const sensorsActive =
    !reducedMotion &&
    (permissionDecision === "granted" ||
      (permissionDecision === null && motionCap === "granted"));

  const registerFrameListener = useCallback((fn: FrameListener) => {
    frameListenersRef.current.add(fn);
    return () => {
      frameListenersRef.current.delete(fn);
    };
  }, []);

  const requestTiltPermission = useCallback(async () => {
    if (reducedMotion) return false;
    const orientationEvt = window.DeviceOrientationEvent as unknown as
      | PermissionCapableEvent
      | undefined;
    const motionEvt = window.DeviceMotionEvent as unknown as
      | PermissionCapableEvent
      | undefined;

    let result: "granted" | "denied" = "denied";
    try {
      if (typeof orientationEvt?.requestPermission === "function") {
        result = await orientationEvt.requestPermission();
      } else {
        result = "granted";
      }
      if (result === "granted" && typeof motionEvt?.requestPermission === "function") {
        try {
          await motionEvt.requestPermission();
        } catch {
          // Orientation permission already granted; ignore optional motion failure.
        }
      }
    } catch {
      result = "denied";
    }

    try {
      localStorage.setItem(MOTION_PERMISSION_STORAGE_KEY, result);
    } catch {
      // Ignore storage failures in private windows.
    }

    setPermissionDecision(result);
    return result === "granted";
  }, [reducedMotion]);

  // Unified light rAF loop writing --lx/--ly on <html>
  useEffect(() => {
    const state = stateRef.current;
    const updateBounds = () => {
      state.width = window.innerWidth || 1;
      state.height = window.innerHeight || 1;
    };
    updateBounds();
    state.lastPointerAt = performance.now() - idleAfterMs;

    let lastWrittenLx = -1;
    let lastWrittenLy = -1;
    let lastNotifiedLx = -1;
    let lastNotifiedLy = -1;

    const writeRootVars = (lx: number, ly: number, force = false) => {
      if (
        !force &&
        Math.abs(lx - lastWrittenLx) <= 0.0018 &&
        Math.abs(ly - lastWrittenLy) <= 0.0018
      ) {
        return;
      }
      lastWrittenLx = lx;
      lastWrittenLy = ly;
      const root = document.documentElement.style;
      root.setProperty("--lx", lx.toFixed(4));
      root.setProperty("--ly", ly.toFixed(4));
    };

    writeRootVars(state.lx, state.ly, true);

    const setFromClient = (clientX: number, clientY: number, isTouch: boolean) => {
      const now = performance.now();
      const prevPx = state.targetLx * state.width;
      const prevPy = state.targetLy * state.height;
      const nx = Math.max(0, Math.min(1, clientX / state.width));
      const ny = Math.max(0, Math.min(1, clientY / state.height));

      state.targetLx = nx;
      state.targetLy = ny;
      state.vxPx = clientX - prevPx;
      state.vyPx = clientY - prevPy;
      state.lastPointerAt = now;

      if (reducedMotion || isTouch) {
        state.lx = nx;
        state.ly = ny;
        if (reducedMotion) {
          writeRootVars(nx, ny);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const isTouch = e.pointerType === "touch";
      if (isTouch) state.isFingerDown = true;
      setFromClient(e.clientX, e.clientY, isTouch);
    };

    const onPointerMove = (e: PointerEvent) => {
      const isTouch = e.pointerType === "touch";
      setFromClient(e.clientX, e.clientY, isTouch);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        state.isFingerDown = false;
      }
    };

    window.addEventListener("resize", updateBounds, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });

    let rafId = 0;
    let paused = document.hidden;

    const tick = (now: number) => {
      if (paused) return;

      const noRecentPointer = now - state.lastPointerAt > idleAfterMs;
      const noRecentTilt = !state.hasTiltInput || now - state.lastTiltAt > idleAfterMs;

      if (!reducedMotion && !state.isFingerDown && noRecentPointer && noRecentTilt) {
        const t = now * 0.001;
        state.targetLx = 0.5 + 0.3 * Math.sin(t * 0.24);
        state.targetLy = 0.42 + 0.24 * Math.sin(t * 0.37 + 1.1);
      }

      if (reducedMotion) {
        state.lx = state.targetLx;
        state.ly = state.targetLy;
      } else {
        state.lx += (state.targetLx - state.lx) * lerp;
        state.ly += (state.targetLy - state.ly) * lerp;
      }

      state.vxPx *= 0.82;
      state.vyPx *= 0.82;

      writeRootVars(state.lx, state.ly);

      if (
        Math.abs(state.lx - lastNotifiedLx) > 0.0008 ||
        Math.abs(state.ly - lastNotifiedLy) > 0.0008
      ) {
        lastNotifiedLx = state.lx;
        lastNotifiedLy = state.ly;
        frameListenersRef.current.forEach((fn) => fn(state, now));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", updateBounds);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [idleAfterMs, lerp, reducedMotion]);

  // DeviceOrientation (tilt) & DeviceMotion (shake) listeners
  useEffect(() => {
    if (!sensorsActive || reducedMotion) return;

    const state = stateRef.current;
    let baseBeta: number | null = null;
    let lastOrientationEvent = 0;

    // Low-pass gravity vector fallback when linear acceleration is unavailable
    let gravX = 0;
    let gravY = 0;
    let gravZ = 9.81;
    let lastShakeAt = 0;

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const now = performance.now();
      if (now - lastOrientationEvent < 16) return;
      lastOrientationEvent = now;

      if (baseBeta === null) {
        baseBeta = Math.max(15, Math.min(65, e.beta));
      }

      state.hasTiltInput = true;
      state.lastTiltAt = now;

      // Priority: finger or very recent mouse input wins over tilt
      if (state.isFingerDown || now - state.lastPointerAt < 1400) return;

      const normX = Math.max(0.08, Math.min(0.92, 0.5 + (e.gamma / 42) * 0.42));
      const deltaBeta = e.beta - baseBeta;
      const normY = Math.max(0.08, Math.min(0.92, 0.42 + (deltaBeta / 38) * 0.38));

      state.targetLx = normX;
      state.targetLy = normY;
    };

    const onMotion = (e: DeviceMotionEvent) => {
      const now = performance.now();
      if (now - lastShakeAt < 800) return;

      let mag = 0;
      const lin = e.acceleration;
      if (lin && lin.x !== null && lin.y !== null && lin.z !== null) {
        mag = Math.hypot(lin.x, lin.y, lin.z);
      } else {
        const acc = e.accelerationIncludingGravity;
        if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
        const alpha = 0.8;
        gravX = alpha * gravX + (1 - alpha) * acc.x;
        gravY = alpha * gravY + (1 - alpha) * acc.y;
        gravZ = alpha * gravZ + (1 - alpha) * acc.z;
        mag = Math.hypot(acc.x - gravX, acc.y - gravY, acc.z - gravZ);
      }

      if (mag >= shakeThreshold) {
        lastShakeAt = now;
        onShakeRef.current?.();
      }
    };

    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    window.addEventListener("devicemotion", onMotion, { passive: true });

    return () => {
      window.removeEventListener("deviceorientation", onOrientation);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [reducedMotion, sensorsActive, shakeThreshold]);

  return {
    lightRef: stateRef,
    reducedMotion,
    needsTiltPermission,
    requestTiltPermission,
    registerFrameListener,
  };
}
