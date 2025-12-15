import React, { useEffect, useState } from "react";

export default function FileExplorer({ onFileOpen }) {
  const [files, setFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState("C:/"); // ✅ Default root (Windows)
  const [loading, setLoading] = useState(false);

  // ✅ Fetch directory contents
  const loadDirectory = async (dir) => {
    if (!window.electronAPI?.readDir) return;
    setLoading(true);
    try {
      const entries = await window.electronAPI.readDir(dir);
      setFiles(entries);
      setCurrentPath(dir);
    } catch (err) {
      console.error("❌ Error loading directory:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Initial load
  useEffect(() => {
    loadDirectory(currentPath);
  }, []);

  // ✅ Handle folder/file click
  const handleClick = async (file) => {
    const newPath = `${currentPath}/${file.name || file}`;
    const isDir = await window.electronAPI.isDir(newPath);
    if (isDir) {
      loadDirectory(newPath);
    } else {
      // Open file in Code Editor
      onFileOpen && onFileOpen(newPath);
    }
  };

  // ✅ Go up one directory
  const goUp = () => {
    if (currentPath === "C:/") return;
    const parent = currentPath.split("/").slice(0, -1).join("/") || "C:/";
    loadDirectory(parent);
  };

  // ✅ Browse any file on system
  const browseAnyFile = async () => {
    try {
      const [fileHandle] = await window.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: "Code files",
            accept: {
              "text/plain": [".py", ".js", ".java", ".cpp", ".c", ".txt"],
            },
          },
        ],
      });
      const file = await fileHandle.getFile();
      const filePath = file.name;
      onFileOpen && onFileOpen(filePath);
    } catch (err) {
      console.warn("⚠️ File selection cancelled or failed:", err);
    }
  };

  return (
    <div className="p-2 text-xs border border-neon rounded h-full overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div className="neon-glow truncate">🗀 {currentPath}</div>
        <div className="flex gap-2">
          <button
            onClick={goUp}
            className="text-neon border border-neon px-2 rounded hover:bg-neon hover:text-black transition"
          >
            ↑ Up
          </button>
          <button
            onClick={browseAnyFile}
            className="text-neon border border-neon px-2 rounded hover:bg-neon hover:text-black transition"
          >
            📂 Open File
          </button>
        </div>
      </div>

      {/* Loading indicator */}
      {loading ? (
        <div className="text-neon text-center py-2 animate-pulse">Loading...</div>
      ) : (
        <ul className="space-y-1">
          {files.length > 0 ? (
            files.map((f, i) => (
              <li
                key={i}
                onClick={() => handleClick(f)}
                className="cursor-pointer hover:text-white flex justify-between"
              >
                <span>
                  {f.isDir ? "🗀" : "📄"} {f.name || f}
                </span>
              </li>
            ))
          ) : (
            <li className="text-gray-500 italic text-center">Empty folder</li>
          )}
        </ul>
      )}
    </div>
  );
}
