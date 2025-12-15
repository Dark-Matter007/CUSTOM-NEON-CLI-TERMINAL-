import React, { useState } from "react";
import BootScreen from "./components/BootScreen";
import TerminalPanel from "./components/TerminalPanel";
import SystemStats from "./components/SystemStats";
import NetworkGlobe from "./components/NetworkGlobe";
import FileExplorer from "./components/FileExplorer";
import VirtualKeyboard from "./components/VirtualKeyboard";
import CodeEditor from "./components/CodeEditor";
import ScreenshotButton from "./components/ScreenshotButton";
import FPSCounter from "./components/FPSCounter";

export default function App() {
  const [bootComplete, setBootComplete] = useState(false);
  const [editorMode, setEditorMode] = useState(false);

  // ✅ Universal Run Handler (works with all languages)
  const handleRunCode = async (code, lang) => {
    const output = await window.electronAPI.runCode(code, lang);
    alert(output);
  };

  return (
    <div className="bg-black text-neon font-mono h-screen w-full overflow-hidden relative">
      {!bootComplete && <BootScreen onFinish={() => setBootComplete(true)} />}

      {bootComplete && (
        <div className="grid grid-rows-[auto_1fr_auto] gap-2 p-4 h-full w-full scanlines grid-bg relative">
          {/* --- Top Section --- */}
          <div className="flex justify-between items-center">
            <SystemStats />
            <NetworkGlobe />
          </div>

          {/* --- Middle Section --- */}
          <div className="flex flex-1 gap-2 mt-2 overflow-hidden">
            {/* File Explorer */}
            <div className="w-1/4 border border-neon rounded p-2 overflow-y-auto border-glow">
              <FileExplorer />
            </div>

            {/* Terminal */}
            <div className="flex-1 border border-neon rounded p-2 border-glow">
              <TerminalPanel />
            </div>

            {/* Right Panel (Keyboard ↔ Editor Toggle) */}
            <div
              className={`transition-all duration-700 border border-neon rounded p-2 border-glow flex flex-col ${
                editorMode ? "w-1/3" : "w-1/4"
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-neon">
                  {editorMode ? "💻 Code Editor" : "⌨️ Virtual Keyboard"}
                </span>
                <button
                  onClick={() => setEditorMode(!editorMode)}
                  className="text-xs px-2 py-1 border border-neon rounded hover:bg-neon hover:text-black transition"
                >
                  {editorMode ? "Switch to Keyboard" : "Switch to Editor"}
                </button>
              </div>

              <div className="flex-1 overflow-hidden">
                {editorMode ? (
                  <CodeEditor
                    filePath="C:/Users/japesh/Desktop/code.java"
                    onRun={handleRunCode}
                  />
                ) : (
                  <VirtualKeyboard />
                )}
              </div>
            </div>
          </div>

          {/* --- Bottom Section --- */}
          <div className="flex justify-between items-center mt-2">
            <FPSCounter />
            <ScreenshotButton />
          </div>
        </div>
      )}
    </div>
  );
}
