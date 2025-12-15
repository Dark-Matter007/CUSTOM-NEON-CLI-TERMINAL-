const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const si = require("systeminformation");
const { spawn, exec } = require("child_process");

let mainWindow;
let currentDir = process.cwd();
let shell;

// ✅ Create persistent window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: "#000000",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const indexPath = path.join(__dirname, "../build/index.html");
  mainWindow
    .loadFile(indexPath)
    .then(() => console.log("✅ UI Loaded Successfully"))
    .catch((err) => console.error("❌ Failed to load UI:", err));

  mainWindow.once("ready-to-show", () => mainWindow.show());

  // ✅ Only quit when user closes manually
  mainWindow.on("close", () => {
    console.log("🟢 Closing app by user action");
    app.quit();
  });
}

// --- 💻 Terminal Shell Initialization ---
function initShell() {
  if (!shell) {
    shell = spawn(process.platform === "win32" ? "powershell.exe" : "bash", [], {
      cwd: currentDir,
      shell: true,
    });

    shell.on("error", (err) => console.error("❌ Shell error:", err));
    shell.on("exit", () => {
      console.log("🟡 Shell exited, recreating...");
      shell = null;
    });
  }
}

// --- 🧠 System Info Handler ---
ipcMain.handle("get-system-info", async () => {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const net = await si.networkStats();

    return {
      cpuLoad: cpu.currentLoad.toFixed(1),
      ramUsed: (mem.active / 1e9).toFixed(1),
      ramTotal: (mem.total / 1e9).toFixed(1),
      netUp: (net[0]?.tx_sec / 1e6).toFixed(2),
      netDown: (net[0]?.rx_sec / 1e6).toFixed(2),
    };
  } catch (err) {
    console.error("❌ Error fetching system info:", err);
    return { cpuLoad: 0, ramUsed: 0, ramTotal: 0, netUp: 0, netDown: 0 };
  }
});

// --- 📂 File System Handlers ---
ipcMain.handle("read-dir", async (_, dirPath) => {
  try {
    if (!fs.existsSync(dirPath)) return [];
    return fs
      .readdirSync(dirPath, { withFileTypes: true })
      .map((entry) => ({
        name: entry.name,
        isDir: entry.isDirectory(),
      }))
      .sort((a, b) => {
        if (a.isDir === b.isDir) return a.name.localeCompare(b.name);
        return a.isDir ? -1 : 1;
      });
  } catch (err) {
    console.error("❌ Error reading directory:", err);
    return [];
  }
});

ipcMain.handle("is-dir", async (_, dirPath) => {
  try {
    return fs.existsSync(dirPath) && fs.lstatSync(dirPath).isDirectory();
  } catch (err) {
    console.error("❌ Error checking directory:", err);
    return false;
  }
});

ipcMain.handle("read-file", async (_, filePath) => {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch (err) {
    console.error("❌ Error reading file:", err);
    return "";
  }
});

ipcMain.handle("write-file", async (_, filePath, content) => {
  try {
    fs.writeFileSync(filePath, content, "utf8");
    return true;
  } catch (err) {
    console.error("❌ Error writing file:", err);
    return false;
  }
});

ipcMain.handle("delete-file", async (_, filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (err) {
    console.error("❌ Error deleting file:", err);
    return false;
  }
});

// --- 🧠 Terminal Command Execution ---
ipcMain.handle("init-shell", async () => {
  initShell();
  return `Shell initialized in ${currentDir}`;
});

ipcMain.handle("run-shell-command", async (_, command) => {
  if (!shell) initShell();

  return new Promise((resolve) => {
    if (command.trim().startsWith("cd")) {
      const target = command.replace(/^cd\s*/, "").trim();
      const newDir =
        target === ".."
          ? path.resolve(currentDir, "..")
          : path.resolve(currentDir, target);

      if (fs.existsSync(newDir) && fs.lstatSync(newDir).isDirectory()) {
        currentDir = newDir;
        shell.stdin.write(`cd "${currentDir}"\n`);
        resolve(`📁 Changed directory to: ${currentDir}`);
      } else {
        resolve(`❌ Directory not found: ${target}`);
      }
      return;
    }

    let output = "";
    shell.stdin.write(`${command}\n`);
    const listener = (data) => (output += data.toString());
    shell.stdout.once("data", listener);
    shell.stderr.once("data", listener);
    setTimeout(() => resolve(output || "[Process complete]"), 400);
  });
});

// --- 🧩 Multi-language Code Execution Handler ---
ipcMain.handle("run-code", async (_, code, lang) => {
  try {
    const ext = lang || "txt";
    const tempFile = path.join(app.getPath("temp"), `neoterm_temp.${ext}`);
    fs.writeFileSync(tempFile, code);

    let command;
    switch (lang) {
      case "python":
        command = `python "${tempFile}"`;
        break;
      case "javascript":
        command = `node "${tempFile}"`;
        break;
      case "cpp":
        const exeFile = tempFile.replace(".cpp", ".exe");
        command = `g++ "${tempFile}" -o "${exeFile}" && "${exeFile}"`;
        break;
      case "c":
        const cExe = tempFile.replace(".c", ".exe");
        command = `gcc "${tempFile}" -o "${cExe}" && "${cExe}"`;
        break;
      case "java":
        const classFile = tempFile.replace(".java", "");
        command = `javac "${tempFile}" && java -cp "${path.dirname(
          tempFile
        )}" ${path.basename(classFile)}`;
        break;
      default:
        return "❌ Unsupported language.";
    }

    return new Promise((resolve) => {
      exec(command, { timeout: 10000 }, (err, stdout, stderr) => {
        const result = err ? stderr || err.message : stdout || "✅ Code executed successfully";

        // ✅ Send result directly to frontend terminal
        if (mainWindow && mainWindow.webContents) {
          mainWindow.webContents.send("terminal-output", result);
        }

        resolve(result);
      });
    });
  } catch (err) {
    console.error("❌ Error running code:", err);
    const errorMsg = `Execution error: ${err.message}`;
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents.send("terminal-output", errorMsg);
    }
    return errorMsg;
  }
});

// --- 💬 IPC for forwarding CodeEditor output to Terminal ---
ipcMain.on("terminal-output", (_, data) => {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send("terminal-output", data);
  }
});

// --- ⚙️ App Lifecycle ---
app.whenReady().then(() => {
  createWindow();

  app.on("window-all-closed", (e) => e.preventDefault());

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
