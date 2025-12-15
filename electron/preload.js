const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // --- 🧠 System + Terminal Commands ---
  getSystemInfo: () => ipcRenderer.invoke("get-system-info"),
  readDir: (dirPath) => ipcRenderer.invoke("read-dir", dirPath),
  isDir: (dirPath) => ipcRenderer.invoke("is-dir", dirPath),
  deleteFile: (filePath) => ipcRenderer.invoke("delete-file", filePath),
  initShell: () => ipcRenderer.invoke("init-shell"),
  runCommand: (command) => ipcRenderer.invoke("run-shell-command", command),

  // --- 💾 File Access (for Code Editor) ---
  readFile: (path) => ipcRenderer.invoke("read-file", path),
  writeFile: (path, content) => ipcRenderer.invoke("write-file", path, content),

  // --- 💻 Code Execution ---
  runCode: (code, lang) => ipcRenderer.invoke("run-code", code, lang),

  // --- 🧩 Terminal Output Bridge ---
  // Send output from frontend → backend
  sendTerminalOutput: (data) => ipcRenderer.send("terminal-output", data),

  // Listen for backend → frontend messages
  onTerminalOutput: (callback) => {
    ipcRenderer.on("terminal-output", (event, data) => callback(event, data));
  },
});
