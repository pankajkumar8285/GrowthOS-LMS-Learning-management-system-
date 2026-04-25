import { useEffect, useRef, useCallback } from "react";

export function useAntiCheat({
  enabled = true,
  maxViolations = 3,
  strictMode = false, 
  onViolation,
  onAutoSubmit,
  onLog, 
}) {
  const violationCount = useRef(0);
  const lastViolationTime = useRef(0);


  const handleViolation = useCallback(
    (reason) => {
      if (!enabled) return;

      const now = Date.now();

  
      if (now - lastViolationTime.current < 1500) return;
      lastViolationTime.current = now;

      violationCount.current += 1;

      
      onViolation?.(reason, violationCount.current);
      onLog?.({ reason, count: violationCount.current, time: now });

    
      if (strictMode) {
        onAutoSubmit?.();
        return;
      }

    
      if (violationCount.current >= maxViolations) {
        onAutoSubmit?.();
      }
    },
    [enabled, maxViolations, strictMode, onViolation, onAutoSubmit, onLog]
  );

  useEffect(() => {
    if (!enabled) return;

    
    const handleContextMenu = (e) => {
      e.preventDefault();
      handleViolation("Right click disabled");
    };

    
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();

      
      if (
        (e.ctrlKey && ["c", "v", "x", "a", "u", "s", "p"].includes(key)) ||
        e.key === "F12" ||
        e.key === "PrintScreen"
      ) {
        e.preventDefault();
        handleViolation(`Restricted key used: ${e.key}`);
      }
    };

    
    const handleVisibility = () => {
      if (document.hidden) {
        handleViolation("Tab switch detected");
      }
    };

    
    const handleBlur = () => {
      handleViolation("Window focus lost (possible app switch)");
    };

    
    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        handleViolation("Fullscreen exited");
      }
    };

  
    const detectDevTools = () => {
      const threshold = 160;
      // If the difference between outer and inner window is large, devtools is likely open
      const widthDiff = window.outerWidth - window.innerWidth > threshold;
      const heightDiff = window.outerHeight - window.innerHeight > threshold;

      if (widthDiff || heightDiff) {
        handleViolation("DevTools opened");
      }
    };

    const devtoolsInterval = setInterval(detectDevTools, 2000);

  
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreen);
    window.addEventListener("blur", handleBlur);

    
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      window.removeEventListener("blur", handleBlur);
      clearInterval(devtoolsInterval);
    };
  }, [enabled, handleViolation]);


  const resetViolations = useCallback(() => {
    violationCount.current = 0;
    lastViolationTime.current = 0;
  }, []);

  return {
    currentViolations: violationCount.current,
    resetViolations,
  };
}