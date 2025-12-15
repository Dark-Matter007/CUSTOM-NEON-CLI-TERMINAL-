import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { getSystemStats } from '../utils/systemInfo';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js';

// ✅ Register all needed components for charts
ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

export default function SystemStats() {
  const [stats, setStats] = useState({
    cpuLoad: 0,
    ramUsed: 0,
    ramTotal: 0,
    netUp: 0,
    netDown: 0,
  });

  const [cpuData, setCpuData] = useState([]);
  const [netUpData, setNetUpData] = useState([]);
  const [netDownData, setNetDownData] = useState([]);

  // ✅ Fetch system stats every second
  useEffect(() => {
    const interval = setInterval(async () => {
      const s = await getSystemStats();

      // Convert to numeric safely
      const cpu = parseFloat(s.cpuLoad) || 0;
      const up = parseFloat(s.netUp) || 0;
      const down = parseFloat(s.netDown) || 0;

      setStats({ ...s, cpuLoad: cpu, netUp: up, netDown: down });

      // Update chart arrays (keep last 30 points)
      setCpuData(prev => [...prev.slice(-30), cpu]);
      setNetUpData(prev => [...prev.slice(-30), up]);
      setNetDownData(prev => [...prev.slice(-30), down]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { display: false },
      y: { display: true, grid: { color: '#00fff733' }, ticks: { color: '#00fff7' } },
    },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    elements: { line: { tension: 0.3 }, point: { radius: 0 } },
  };

  // ✅ CPU Usage Chart
  const cpuChart = {
    labels: Array(cpuData.length).fill(''),
    datasets: [
      {
        label: 'CPU Load (%)',
        data: cpuData,
        borderColor: '#00fff7',
        backgroundColor: '#00fff722',
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  // ✅ Network Chart (Upload + Download)
  const netChart = {
    labels: Array(netUpData.length).fill(''),
    datasets: [
      {
        label: 'Upload (MB/s)',
        data: netUpData,
        borderColor: '#00ff88',
        backgroundColor: '#00ff8844',
        borderWidth: 2,
        fill: true,
      },
      {
        label: 'Download (MB/s)',
        data: netDownData,
        borderColor: '#ff00aa',
        backgroundColor: '#ff00aa33',
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  return (
    <div className="p-3 text-xs text-neon rounded border border-neon border-glow shadow-md">
      <div className="font-bold neon-glow">🕒 {new Date().toLocaleTimeString()}</div>
      <div>⚙️ CPU: {stats.cpuLoad?.toFixed(1)}%</div>
      <div>💾 RAM: {stats.ramUsed}/{stats.ramTotal} GB</div>
      <div>🌐 Network ↑ {stats.netUp}MB/s ↓ {stats.netDown}MB/s</div>

      {/* CPU Line Chart */}
      <div className="h-20 mt-2">
        <Line
          data={cpuChart}
          options={{
            ...commonOptions,
            scales: { ...commonOptions.scales, y: { min: 0, max: 100, display: true } },
          }}
        />
      </div>

      {/* Network Speed Chart */}
      <div className="h-20 mt-3">
        <Line
          data={netChart}
          options={{
            ...commonOptions,
            scales: { ...commonOptions.scales, y: { min: 0, max: 10, display: true } },
          }}
        />
      </div>
    </div>
  );
}
