import React from 'react';
import html2canvas from 'html2canvas';

export default function ScreenshotButton() {
  const takeShot = async () => {
    const canvas = await html2canvas(document.body);
    const link = document.createElement('a');
    link.download = `screenshot-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <button
      onClick={takeShot}
      className="bg-neon text-black font-bold py-1 px-3 rounded hover:scale-105 transition"
    >
      📸 Screenshot
    </button>
  );
}
