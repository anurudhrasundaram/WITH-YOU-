import { useState, useEffect } from 'react';

export function useShakeDetection(onShake: () => void, threshold = 15) {
  useEffect(() => {
    let lastX: number | null = null;
    let lastY: number | null = null;
    let lastZ: number | null = null;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;

      const { x, y, z } = acceleration;

      if (lastX !== null && lastY !== null && lastZ !== null) {
        const deltaX = Math.abs(lastX - (x || 0));
        const deltaY = Math.abs(lastY - (y || 0));
        const deltaZ = Math.abs(lastZ - (z || 0));

        if ((deltaX > threshold && deltaY > threshold) || (deltaX > threshold && deltaZ > threshold) || (deltaY > threshold && deltaZ > threshold)) {
          onShake();
        }
      }

      lastX = x;
      lastY = y;
      lastZ = z;
    };

    // Browsers like iOS Safari require explicit permission
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      // We need a user gesture to trigger this call, 
      // so in a real app, we would call this inside a button click.
      // For now, we'll just listen and hope it's granted or pre-granted.
    }

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [onShake, threshold]);
}
