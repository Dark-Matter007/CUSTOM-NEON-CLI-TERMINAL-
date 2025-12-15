import React from "react";
import { Howl } from "howler";

export default function VirtualKeyboard() {
  const keyboardSound = new Howl({
    src: [new URL("../../assets/sounds/keyboard.wav", import.meta.url).href],
    volume: 0.2,
  });

  const handleKey = (key) => {
    keyboardSound.play();
    window.dispatchEvent(new KeyboardEvent("keydown", { key }));
  };

  const keys = [
    "ESC",
    "TAB",
    "Q",
    "W",
    "E",
    "R",
    "T",
    "Y",
    "U",
    "I",
    "O",
    "P",
    "A",
    "S",
    "D",
    "F",
    "G",
    "H",
    "J",
    "K",
    "L",
    "Z",
    "X",
    "C",
    "V",
    "B",
    "N",
    "M",
    "ENTER",
  ];

  return (
    <div className="grid grid-cols-10 gap-1 text-center text-xs border border-neon p-2 rounded">
      {keys.map((key, idx) => (
        <button
          key={idx}
          onClick={() => handleKey(key)}
          className="p-1 border border-neon hover:bg-neon hover:text-black rounded transition duration-150"
        >
          {key}
        </button>
      ))}
    </div>
  );
}
