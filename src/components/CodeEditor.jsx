import React, { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";

export default function CodeEditor({ filePath, onRun }) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("Ready");
  const [output, setOutput] = useState("");
  const [currentFile, setCurrentFile] = useState(filePath || "");

  // ✅ Auto language detection
  const getLanguageFromPath = (path) => {
    if (!path) return "plaintext";
    const ext = path.split(".").pop().toLowerCase();
    switch (ext) {
      case "py": return "python";
      case "js": return "javascript";
      case "java": return "java";
      case "cpp": return "cpp";
      case "c": return "c";
      default: return "plaintext";
    }
  };

  // ✅ Load file content
  const loadFile = async (path) => {
    if (window.electronAPI?.readFile && path) {
      const data = await window.electronAPI.readFile(path);
      setCode(data);
      setCurrentFile(path);
      setOutput("");
      setStatus("Ready");
    }
  };

  useEffect(() => {
    if (filePath) loadFile(filePath);
  }, [filePath]);

  // ✅ Save file
  const handleSave = async () => {
    if (!currentFile) return;
    await window.electronAPI.writeFile(currentFile, code);
    setStatus("💾 Saved!");
    setTimeout(() => setStatus("Ready"), 1500);
  };

  // ✅ Browse/Open file
  const handleBrowse = (e) => {
    const file = e.target.files[0];
    if (file) loadFile(file.path);
  };

  // ✅ Run code
  const handleRun = async () => {
    const lang = getLanguageFromPath(currentFile);
    setStatus(`Running ${lang.toUpperCase()}...`);
    try {
      const result = await window.electronAPI.runCode(code, lang);
      setOutput(result);
      setStatus("✅ Done");
      window.electronAPI.sendTerminalOutput(result);
    } catch (err) {
      const errorMsg = err.message || "Execution failed";
      setOutput(errorMsg);
      window.electronAPI.sendTerminalOutput(errorMsg);
      setStatus("❌ Error");
    }
  };

  return (
    <div className="flex flex-col h-full border border-neon rounded">
      {/* Header bar */}
      <div className="flex justify-between items-center bg-black text-neon p-1 text-sm border-b border-neon">
        <span className="truncate w-[60%]" title={currentFile}>
          {currentFile || "Untitled"}
        </span>

        <div className="flex gap-2 items-center">
          {/* Open */}
          <label
            htmlFor="fileInput"
            className="px-2 py-1 border border-neon rounded cursor-pointer hover:bg-neon hover:text-black transition"
          >
            Open 📂
          </label>
          <input
            id="fileInput"
            type="file"
            className="hidden"
            onChange={handleBrowse}
          />

          {/* Save */}
          <button
            onClick={handleSave}
            className="px-2 py-1 border border-neon rounded hover:bg-neon hover:text-black transition"
          >
            Save
          </button>

          {/* Play Button (▶) — NO outline or border */}
          <button
            onClick={handleRun}
            title="Run Code"
            className="p-1 text-neon hover:text-black hover:bg-neon rounded-full transition transform hover:scale-110 focus:outline-none border-none"
            style={{
              outline: "none",
              boxShadow: "none",
              border: "none",
            }}
          >
            ▶
          </button>
        </div>
      </div>

      {/* Editor — Increased height */}
      <div className="flex-[0.93]">
        <Editor
          theme="vs-dark"
          height="100%"
          language={getLanguageFromPath(currentFile)}
          value={code}
          onChange={(v) => setCode(v)}
          options={{
            fontSize: 14,
            fontFamily: "Share Tech Mono, monospace",
            minimap: { enabled: false },
            automaticLayout: true,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
          }}
        />
      </div>

      {/* Status bar */}
      <div className="border-t border-neon text-xs text-neon p-1">
        {status} | Language: {getLanguageFromPath(currentFile).toUpperCase()}
      </div>

      {/* Output — smaller height */}
      <div className="bg-black border-t border-neon text-cyan-300 text-xs p-2 font-mono overflow-y-auto h-16">
        <pre>{output || "▶ Output will appear here..."}</pre>
      </div>
    </div>
  );
}
