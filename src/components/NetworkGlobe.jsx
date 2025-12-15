import React, { useEffect, useState } from "react";
import { Howl } from "howler";

// Helper to measure ping latency
async function measurePing() {
  const start = Date.now();
  try {
    await fetch("https://www.google.com/favicon.ico", { mode: "no-cors" });
    return Date.now() - start;
  } catch {
    return null;
  }
}

export default function NetworkGlobe() {
  const [online, setOnline] = useState(navigator.onLine);
  const [ping, setPing] = useState(null);
  const [pulse, setPulse] = useState(false);

  // Cyberpunk connection sound
  const networkSound = new Howl({
    src: [new URL("../../assets/sounds/network.wav", import.meta.url).href],
    volume: 0.4,
  });

  // Detect connection changes
  useEffect(() => {
    const updateStatus = () => {
      setPulse(true);
      setTimeout(() => setPulse(false), 400);
      networkSound.play();
      setOnline(navigator.onLine);
    };
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  // Measure ping periodically
  useEffect(() => {
    const loop = setInterval(async () => {
      if (online) setPing(await measurePing());
      else setPing(null);
    }, 4000);
    return () => clearInterval(loop);
  }, [online]);

  return (
    <div className="w-80 h-80 text-center flex flex-col items-center justify-center globe-container">
      <img
        src={new URL("../../assets/textures/globe.gif", import.meta.url).href}
        alt="Cyber Globe"
        className={`w-72 h-72 rounded-full border border-neon shadow-lg border-glow ${
          pulse ? "scale-105 transition-transform duration-300" : ""
        }`}
      />
      <div
        className={`mt-3 text-sm font-semibold ${
          online ? "text-neon animate-pulse" : "text-red-500"
        }`}
      >
        {online ? "🟢 ONLINE" : "🔴 OFFLINE"}
      </div>
      {ping !== null && (
        <div className="text-xs text-cyan-400 mt-1">
          Ping: <span className="text-neon">{ping} ms</span>
        </div>
      )}
    </div>
  );
}
