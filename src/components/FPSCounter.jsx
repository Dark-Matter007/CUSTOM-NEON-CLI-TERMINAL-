import React, { useEffect, useState } from 'react';

export default function FPSCounter() {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let lastFrame = performance.now();
    let frames = 0;

    function loop(now) {
      frames++;
      if (now - lastFrame >= 1000) {
        setFps(frames);
        frames = 0;
        lastFrame = now;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }, []);

  return (
    <div className="fps-counter neon-pulse">
      FPS: {fps}
    </div>
  );
}
