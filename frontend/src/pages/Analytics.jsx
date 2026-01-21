import React, { useState, useEffect, useCallback, useContext } from 'react';
import { SocketContext } from '../context/SocketContext.jsx';
import { deviceAPI, reportAPI } from '../services/api.js';
import socketService from '../services/socketService';
import {
  BarChart3,
  Activity,
  Battery,
  Thermometer,
  Droplets,
  Eye,
  TrendingUp,
  AlertTriangle,
  Download,
  Calendar,
  FileText
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { format, subHours, subDays } from 'date-fns';
import toast from 'react-hot-toast';

export default function AnalyticsPage() {
  const socket = useContext(SocketContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('24h'); // 24h, 7d, 30d
  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    online: 0,
    offline: 0,
    avgBattery: 0,
    lowBattery: 0,
    criticalBattery: 0,
  });

  useEffect(() => {
    loadDevices();
    loadTelemetryHistory();
  }, [timeRange]);

  const loadDevices = async () => {
    try {
      const res = await deviceAPI.getDevices(1, 100);
      const devicesList = res.data.data.devices;
      setDevices(devicesList);
      calculateStats(devicesList);
    } catch (e) {
      console.error('Error loading devices:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadTelemetryHistory = async () => {
    // Simulate historical data (replace with actual API call)
    const now = new Date();
    const points = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30;
    const interval = timeRange === '24h' ? 1 : timeRange === '7d' ? 24 : 24;
    
    const history = Array.from({ length: points }, (_, i) => {
      const time = timeRange === '24h' 
        ? subHours(now, points - i)
        : subDays(now, points - i);
      
      return {
        time: format(time, timeRange === '24h' ? 'HH:mm' : 'MMM dd'),
        timestamp: time.getTime(),
        temperature: 20 + Math.random() * 10,
        humidity: 40 + Math.random() * 20,
        motionEvents: Math.floor(Math.random() * 15),
        onlineDevices: Math.floor(devices.length * (0.85 + Math.random() * 0.15)),
      };
    });
    
    setTelemetryHistory(history);
  };

  const calculateStats = (devicesList) => {
    const total = devicesList.length;
    const online = devicesList.filter(d => d.status === 'online').length;
    const offline = total - online;
    const avgBattery = devicesList.reduce((sum, d) => sum + (d.battery_level || 0), 0) / total;
    const lowBattery = devicesList.filter(d => d.battery_level < 20).length;
    const criticalBattery = devicesList.filter(d => d.battery_level < 10).length;

    setStats({
      total,
      online,
      offline,
      avgBattery: avgBattery.toFixed(1),
      lowBattery,
      criticalBattery,
    });
  };

  // Real-time updates
  const handleTelemetry = useCallback((payload) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.device_id === payload.device_id
          ? { ...d, lastTelemetry: payload.metrics, battery_level: payload.battery_level }
          : d
      );
      calculateStats(updated);
      return updated;
    });

    // Add to time-series data
    setTelemetryHistory(prev => {
      const newData = [...prev];
      const now = new Date();
      const lastPoint = newData[newData.length - 1];
      
      // Only add new point if time has changed significantly
      if (!lastPoint || now.getTime() - lastPoint.timestamp > 60000) {
        newData.push({
          time: format(now, 'HH:mm'),
          timestamp: now.getTime(),
          temperature: payload.metrics?.temperature || 0,
          humidity: payload.metrics?.humidity || 0,
          motionEvents: 0,
          onlineDevices: devices.filter(d => d.status === 'online').length,
        });
        
        // Keep only last 50 points
        if (newData.length > 50) newData.shift();
      }
      
      return newData;
    });
  }, [devices]);

  const handleStatus = useCallback((payload) => {
    setDevices((prev) => {
      const updated = prev.map((d) =>
        d.device_id === payload.device_id
          ? { ...d, status: payload.status, battery_level: payload.battery_level }
          : d
      );
      calculateStats(updated);
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!socket) return;
    const unsubTelemetry = socketService.on('telemetry', handleTelemetry);
    const unsubStatus = socketService.on('status', handleStatus);
    return () => {
      unsubTelemetry();
      unsubStatus();
    };
  }, [socket, handleTelemetry, handleStatus]);

  // Export Functions
  const exportToCSV = () => {
    try {
      const headers = ['Device ID', 'Name', 'Type', 'Status', 'Battery %', 'Location', 'Last Seen'];
      const rows = devices.map(d => [
        d.device_id,
        d.name,
        d.type,
        d.status,
        d.battery_level?.toFixed(1) || 'N/A',
        d.location || 'Unknown',
        d.last_seen ? new Date(d.last_seen).toLocaleString() : 'Never'
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `iot-devices-${format(new Date(), 'yyyy-MM-dd-HHmm')}.csv`;
      link.click();
      
      toast.success('CSV exported successfully!');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error(error);
    }
  };

  const exportTelemetryCSV = () => {
    try {
      const headers = ['Time', 'Temperature (°C)', 'Humidity (%)', 'Motion Events', 'Online Devices'];
      const rows = telemetryHistory.map(d => [
        d.time,
        d.temperature?.toFixed(1) || '',
        d.humidity?.toFixed(1) || '',
        d.motionEvents || 0,
        d.onlineDevices || 0
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `telemetry-history-${format(new Date(), 'yyyy-MM-dd-HHmm')}.csv`;
      link.click();
      
      toast.success('Telemetry data exported!');
    } catch (error) {
      toast.error('Failed to export telemetry');
      console.error(error);
    }
  };


  // Device type breakdown
  const deviceTypeStats = devices.reduce((acc, device) => {
    const type = device.type;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  // Battery health categories
  const batteryCategories = {
    excellent: devices.filter(d => d.battery_level >= 80).length,
    good: devices.filter(d => d.battery_level >= 50 && d.battery_level < 80).length,
    fair: devices.filter(d => d.battery_level >= 20 && d.battery_level < 50).length,
    low: devices.filter(d => d.battery_level < 20).length,
  };

  // Battery distribution for chart
  const batteryDistribution = devices.map(d => ({
    name: d.name.substring(0, 15),
    battery: d.battery_level || 0,
    type: d.type
  })).sort((a, b) => a.battery - b.battery);

  // Top devices by activity
  const activeDevices = [...devices]
    .filter(d => d.last_seen)
    .sort((a, b) => new Date(b.last_seen) - new Date(a.last_seen))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">Real-time insights and device statistics</p>
        </div>
        
        {/* Export Buttons */}
        <div className="flex gap-3">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Download size={18} />
            Export Devices CSV
          </button>
          <button
            onClick={exportTelemetryCSV}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <FileText size={18} />
            Export Telemetry
          </button>
          
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setTimeRange('24h')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            timeRange === '24h'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Calendar size={16} className="inline mr-2" />
          Last 24 Hours
        </button>
        <button
          onClick={() => setTimeRange('7d')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            timeRange === '7d'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Last 7 Days
        </button>
        <button
          onClick={() => setTimeRange('30d')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            timeRange === '30d'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Last 30 Days
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total Devices"
          value={stats.total}
          icon={<BarChart3 />}
          color="blue"
        />
        <MetricCard
          title="Online Devices"
          value={stats.online}
          subtitle={`${((stats.online / stats.total) * 100).toFixed(0)}% uptime`}
          icon={<Activity />}
          color="green"
        />
        <MetricCard
          title="Avg Battery"
          value={`${stats.avgBattery}%`}
          subtitle={`${stats.lowBattery} devices low`}
          icon={<Battery />}
          color="yellow"
        />
        <MetricCard
          title="Critical Alerts"
          value={stats.criticalBattery}
          subtitle="Battery < 10%"
          icon={<AlertTriangle />}
          color="red"
        />
      </div>

      {/* Time-Series Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Temperature & Humidity Trends */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Thermometer size={20} />
            Temperature & Humidity Trends
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={telemetryHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="temperature" stroke="#ef4444" name="Temperature (°C)" strokeWidth={2} />
              <Line type="monotone" dataKey="humidity" stroke="#3b82f6" name="Humidity (%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Device Availability */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity size={20} />
            Device Availability
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={telemetryHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="onlineDevices" stroke="#10b981" fill="#10b981" fillOpacity={0.3} name="Online Devices" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Motion Events & Battery Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Motion Events */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Eye size={20} />
            Motion Detection Events
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={telemetryHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="motionEvents" fill="#f59e0b" name="Motion Events" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Battery Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Battery size={20} />
            Battery Levels by Device
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={batteryDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="battery" fill="#22c55e" name="Battery %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Device Type Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BarChart3 size={20} />
            Device Types
          </h2>
          <div className="space-y-3">
            {Object.entries(deviceTypeStats).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {type === 'temperature' && '🌡️'}
                    {type === 'humidity' && '💧'}
                    {type === 'motion_detector' && '👁️'}
                    {type === 'actuator' && '💡'}
                  </span>
                  <span className="capitalize font-medium">{type.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="font-bold text-gray-700 w-8">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Battery Health */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Battery size={20} />
            Battery Health Categories
          </h2>
          <div className="space-y-3">
            <BatteryBar label="Excellent (80-100%)" count={batteryCategories.excellent} color="green" total={stats.total} />
            <BatteryBar label="Good (50-79%)" count={batteryCategories.good} color="blue" total={stats.total} />
            <BatteryBar label="Fair (20-49%)" count={batteryCategories.fair} color="yellow" total={stats.total} />
            <BatteryBar label="Low (<20%)" count={batteryCategories.low} color="red" total={stats.total} />
          </div>
        </div>
      </div>

      {/* Most Active Devices */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp size={20} />
          Most Active Devices
        </h2>
        <div className="space-y-3">
          {activeDevices.map((device, index) => (
            <div key={device.device_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                <div>
                  <p className="font-semibold">{device.name}</p>
                  <p className="text-sm text-gray-500">{device.location || 'Unknown location'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Last seen</p>
                <p className="font-medium">{new Date(device.last_seen).toLocaleTimeString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Health Summary */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">System Health Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-blue-100 text-sm mb-1">Overall Status</p>
            <p className="text-3xl font-bold">
              {stats.offline === 0 ? '✅ Excellent' : stats.offline < 3 ? '⚠️ Good' : '❌ Attention Needed'}
            </p>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">Devices Needing Attention</p>
            <p className="text-3xl font-bold">{stats.offline + stats.criticalBattery}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">System Uptime</p>
            <p className="text-3xl font-bold">{((stats.online / stats.total) * 100).toFixed(1)}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function MetricCard({ title, value, subtitle, icon, color }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
  };

  return (
    <div className={`${colorMap[color]} rounded-lg p-6 border-2`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium uppercase tracking-wide opacity-75">{title}</p>
        <div className="opacity-50">{icon}</div>
      </div>
      <p className="text-3xl font-bold mb-1">{value}</p>
      {subtitle && <p className="text-xs opacity-75">{subtitle}</p>}
    </div>
  );
}

function BatteryBar({ label, count, color, total }) {
  const colorMap = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
  };

  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-600 w-32">{label}</span>
      <div className="flex-1 mx-4 bg-gray-200 rounded-full h-3">
        <div
          className={`${colorMap[color]} h-3 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <span className="font-bold text-gray-700 w-12 text-right">{count}</span>
    </div>
  );
}
