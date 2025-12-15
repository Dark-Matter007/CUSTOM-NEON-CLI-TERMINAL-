export async function initShell() {
  try {
    return await window.electronAPI.initShell();
  } catch (err) {
    return `❌ Failed to start shell: ${err.message}`;
  }
}

export async function runCommand(cmd) {
  try {
    if (!cmd.trim()) return "";
    const output = await window.electronAPI.runCommand(cmd);
    return output || "[No output]";
  } catch (err) {
    return `Error: ${err.message}`;
  }
}
