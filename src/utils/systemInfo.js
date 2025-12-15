// src/utils/systemInfo.js

// ✅ Safely request system stats from Electron main process
export async function getSystemStats() {
  try {
    if (window.electronAPI && window.electronAPI.getSystemInfo) {
      const data = await window.electronAPI.getSystemInfo();
      return data;
    } else {
      console.warn('⚠️ Electron API not available — returning fallback stats');
      return {
        cpuLoad: 0,
        ramUsed: 0,
        ramTotal: 0,
        netUp: 0,
        netDown: 0
      };
    }
  } catch (error) {
    console.error('❌ Failed to get system stats:', error);
    return {
      cpuLoad: 0,
      ramUsed: 0,
      ramTotal: 0,
      netUp: 0,
      netDown: 0
    };
  }
}
