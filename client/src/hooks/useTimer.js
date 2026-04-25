import { useState, useEffect, useRef, useCallback } from "react";

export function useTimer({
  initialTime, // in seconds
  onTick,
  onExpire,
  onWarning,
  onPause,
  onResume,
}) {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef(null);
  const warned5Min = useRef(false);
  const warned1Min = useRef(false);

  // ── START TIMER ─────────────────────────────────────
  const start = useCallback(() => {
    if (intervalRef.current) return;

    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;

        // ⏰ 5 min warning (300 seconds)
        if (next === 300 && !warned5Min.current) {
          warned5Min.current = true;
          onWarning?.("5min");
        }

        // ⏰ 1 min warning (60 seconds)
        if (next === 60 && !warned1Min.current) {
          warned1Min.current = true;
          onWarning?.("1min");
        }

        // ⛔ Time Over
        if (next <= 0) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setIsRunning(false);
          onExpire?.();
          return 0;
        }

        onTick?.(next);
        return next;
      });
    }, 1000);
  }, [onTick, onExpire, onWarning]);

  // ── STOP/CLEAR TIMER ────────────────────────────────
  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // ── PAUSE TIMER ─────────────────────────────────────
  const pause = useCallback(() => {
    stop();
    onPause?.();
  }, [stop, onPause]);

  // ── RESUME TIMER ────────────────────────────────────
  const resume = useCallback(() => {
    if (!isRunning && timeLeft > 0) {
      start();
      onResume?.();
    }
  }, [start, isRunning, timeLeft, onResume]);

  // ── RESET/RE-INIT TIMER ─────────────────────────────
  const reset = useCallback(
    (newTime) => {
      stop();
      warned5Min.current = false;
      warned1Min.current = false;
      setTimeLeft(newTime ?? initialTime);
    },
    [stop, initialTime]
  );

  // ── AUTO-SYNC WITH TAB VISIBILITY ───────────────────
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        pause(); 
      } else {
        resume(); 
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      stop(); // Final cleanup
    };
  }, [pause, resume, stop]);

  // ── FORMATTER (HH:MM:SS or MM:SS) ───────────────────
  const format = useCallback((secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;

    const parts = [m, s].map((v) => String(v).padStart(2, "0"));
    if (h > 0) parts.unshift(String(h).padStart(2, "0"));
    
    return parts.join(":");
  }, []);

  return {
    timeLeft,
    isRunning,
    start,
    stop,
    pause,
    resume,
    reset,
    format,
  };
}