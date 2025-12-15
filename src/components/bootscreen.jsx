import React, { useEffect, useState } from "react";
import { Howl } from "howler";

export default function BootScreen({ onFinish }) {
  const [text, setText] = useState("");
  const [bootDone, setBootDone] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const bootLines = [
    "Initializing NeoTerm OS...",
    "Loading cybernetic modules...",
    "Establishing secure uplink...",
    "Syncing neural interface...",
    "Calibrating visual systems...",
    "System integrity: OK",
    "Welcome, japesh.",
  ];

  useEffect(() => {
    const bootSound = new Howl({
      src: [new URL("../../assets/sounds/boot.mp3", import.meta.url).href],
      volume: 0.6,
      html5: true, // ✅ (1) ensures audio stability and prevents cutoff/flicker on Electron
    });
    bootSound.play();

    let i = 0;
    const interval = setInterval(() => {
      if (i < bootLines.length) {
        setText((prev) => prev + bootLines[i] + "\n");
        i++;
      } else {
        clearInterval(interval);
        setBootDone(true);
     setTimeout(() => {
  setFadeOut(true);
  setTimeout(() => {
    bootSound.stop();
    if (typeof onFinish === "function") {
      onFinish(); // go to main UI
    }
  }, 2500);
}, 1000);

      }
    }, 700);

    // ✅ (3) ensures cleanup to prevent flicker if fast reload
    return () => {
      clearInterval(interval);
      bootSound.unload();
    };
  }, [onFinish]);

  return (
    <div
      className={`flex flex-col items-center justify-center h-screen bg-black text-neon font-mono text-lg p-8 relative overflow-hidden transition-opacity duration-[2500ms] ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Background flicker overlay */}
      <div className="absolute inset-0 bg-black opacity-20 flicker"></div>

      {/* NeoTerm Title */}
      <div className="text-5xl md:text-6xl font-bold mb-6 tracking-widest neon-title">
        <span className="glitch" data-text="NEOTERM">
          [NEOTERM]
        </span>
      </div>

      {/* Boot sequence text */}
      <pre className="relative z-10 whitespace-pre-line text-center animate-pulse text-cyan-300">
        {text}
      </pre>
    </div>
  );
}
