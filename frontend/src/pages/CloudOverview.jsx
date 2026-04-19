import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Cloud, Server, Activity, ShieldCheck } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const CloudOverview = () => {
  const [metrics, setMetrics] = useState({ cpu: [], requests: [], blockedRequests: [], errors5xx: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/cloud/metrics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMetrics(res.data);
      } catch (err) {
        console.error('Failed to fetch metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const commonOptions = {
    responsive: true,
    animation: { duration: 0 },
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' }, beginAtZero: true }
    }
  };

  const createChartData = (data, color, label) => ({
    labels: data.map(d => new Date(d.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})),
    datasets: [{
      label,
      data: data.map(d => d.value),
      borderColor: color,
      backgroundColor: `${color}33`,
      borderWidth: 2,
      tension: 0.4,
      fill: true
    }]
  });

  if (loading) return <div className="text-center mt-8 text-muted">Connecting to AWS CloudWatch...</div>;

  return (
    <div className="fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Cloud size={28} className="text-primary" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>AWS Cloud Infrastructure</h2>
      </div>

      <div className="stats-grid">
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={20} className="text-primary" />
            <h5 className="text-white m-0">ECS Fargate CPU Utilization</h5>
          </div>
          <Line options={commonOptions} data={createChartData(metrics.cpu, '#8b5cf6', 'CPU %')} />
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Server size={20} className="text-secondary" />
            <h5 className="text-white m-0">ALB Request Count</h5>
          </div>
          <Line options={commonOptions} data={createChartData(metrics.requests, '#06b6d4', 'Requests')} />
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={20} className="text-danger" />
            <h5 className="text-white m-0">WAF Blocked Requests</h5>
          </div>
          <Line options={commonOptions} data={createChartData(metrics.blockedRequests || [], '#ef4444', 'Blocked')} />
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Server size={20} className="text-success" />
            <h5 className="text-white m-0">Server Error Trends (5XX)</h5>
          </div>
          <Line options={commonOptions} data={createChartData(metrics.errors5xx || [], '#10b981', 'Errors')} />
        </div>
      </div>
    </div>
  );
};

export default CloudOverview;
