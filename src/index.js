import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "../style.css";  // ✅ import your global styles
import "xterm/css/xterm.css"; // ✅ optional: include xterm styles globally

// Wait for DOM to be ready before mounting
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("root");
  if (container) {
    const root = createRoot(container);
    root.render(<App />);
  } else {
    console.error("❌ Root element not found. Check index.html for <div id='root'></div>");
  }
});
