import React, { useState, useEffect, useCallback, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import socketService from '../services/socketService';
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
  ResponsiveContainer
} from 'recharts';


export default function RealtimeChart({ devices = [] }) {
  const socket = useContext(SocketContext);
  const [activeTab, setActiveTab] = useState('temperature');
  const [tempHistory, setTempHistory] = useState([]);
  const [humidityHistory, setHumidityHistory] = useState([]);
  const [motionHistory, setMotionHistory] = useState([]);
  const [selectedTemp, setSelectedTemp] = useState([]);
  const [selectedHumidity, setSelectedHumidity] = useState([]);
  const [selectedMotion, setSelectedMotion] = useState([]);


  // ✅ FIXED: Handle multiple type variations
  const tempSensors = devices.filter(d => 
    d.type === 'temperature' || 
    d.type === 'temperature_sensor'
  );
  
  const humiditySensors = devices.filter(d => 
    d.type === 'humidity' || 
    d.type === 'humidity_sensor'
  );
  
  const motionSensors = devices.filter(d => 
    d.type === 'motion_detector' || 
    d.type === 'motion' || 
    d.type === 'motion_sensor'
  );


  // Auto-select first 2 sensors of each type when devices load
  useEffect(() => {
    if (tempSensors.length > 0 && selectedTemp.length === 0) {
      const defaultTemp = tempSensors.slice(0, 2).map(d => d.device_id);
      setSelectedTemp(defaultTemp);
    }
    if (humiditySensors.length > 0 && selectedHumidity.length === 0) {
      const defaultHumidity = humiditySensors.slice(0, 2).map(d => d.device_id);
      setSelectedHumidity(defaultHumidity);
    }
    if (motionSensors.length > 0 && selectedMotion.length === 0) {
      const defaultMotion = motionSensors.slice(0, 2).map(d => d.device_id);
      setSelectedMotion(defaultMotion);
    }
  }, [devices]);


  // Handle telemetry updates
  const handleTelemetry = useCallback((payload) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });


    // Temperature sensors
    if (payload.metrics?.temperature !== undefined && selectedTemp.includes(payload.device_id)) {
      setTempHistory((prev) => {
        const existing = prev.find(item => item.time === timestamp);
        if (existing) {
          return prev.map(item => 
            item.time === timestamp 
              ? { ...item, [payload.device_id]: payload.metrics.temperature }
              : item
          );
        }
        const newEntry = { time: timestamp, [payload.device_id]: payload.metrics.temperature };
        return [...prev, newEntry].slice(-20);
      });
    }


    // Humidity sensors
    if (payload.metrics?.humidity !== undefined && selectedHumidity.includes(payload.device_id)) {
      setHumidityHistory((prev) => {
        const existing = prev.find(item => item.time === timestamp);
        if (existing) {
          return prev.map(item => 
            item.time === timestamp 
              ? { ...item, [payload.device_id]: payload.metrics.humidity }
              : item
          );
        }
        const newEntry = { time: timestamp, [payload.device_id]: payload.metrics.humidity };
        return [...prev, newEntry].slice(-20);
      });
    }


    // Motion sensors
    if (payload.metrics?.motion_detected !== undefined && selectedMotion.includes(payload.device_id)) {
      setMotionHistory((prev) => {
        const existing = prev.find(item => item.time === timestamp);
        const motionValue = payload.metrics.motion_detected ? 1 : 0;
        if (existing) {
          return prev.map(item => 
            item.time === timestamp 
              ? { ...item, [payload.device_id]: motionValue }
              : item
          );
        }
        const newEntry = { time: timestamp, [payload.device_id]: motionValue };
        return [...prev, newEntry].slice(-20);
      });
    }
  }, [selectedTemp, selectedHumidity, selectedMotion]);


  useEffect(() => {
    if (!socket) return;
    const unsubscribe = socketService.on('telemetry', handleTelemetry);
    return () => unsubscribe();
  }, [socket, handleTelemetry]);


  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];


  // Tab configuration
  const tabs = [
    { id: 'temperature', label: '🌡️ Temperature', count: tempSensors.length },
    { id: 'humidity', label: '💧 Humidity', count: humiditySensors.length },
    { id: 'motion', label: '👁️ Motion', count: motionSensors.length }
  ];


  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b mb-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-medium text-sm transition-colors ${
              activeTab === tab.id
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>


      {/* Temperature Tab */}
      {activeTab === 'temperature' && (
        <TabContent
          sensors={tempSensors}
          selected={selectedTemp}
          setSelected={setSelectedTemp}
          history={tempHistory}
          colors={colors}
          devices={devices}
          unit="°C"
          label="Temperature"
          metricKey="temperature"
        />
      )}


      {/* Humidity Tab */}
      {activeTab === 'humidity' && (
        <TabContent
          sensors={humiditySensors}
          selected={selectedHumidity}
          setSelected={setSelectedHumidity}
          history={humidityHistory}
          colors={colors}
          devices={devices}
          unit="%"
          label="Humidity"
          metricKey="humidity"
        />
      )}


      {/* Motion Tab */}
      {activeTab === 'motion' && (
        <MotionTabContent
          sensors={motionSensors}
          selected={selectedMotion}
          setSelected={setSelectedMotion}
          history={motionHistory}
          colors={colors}
          devices={devices}
        />
      )}
    </div>
  );
}


// ✅ Helper function to get consistent color for a sensor
function getSensorColor(sensorId, allSensors, colors) {
  const index = allSensors.findIndex(s => s.device_id === sensorId);
  return colors[index % colors.length];
}


// Reusable Tab Content (Temperature & Humidity)
function TabContent({ sensors, selected, setSelected, history, colors, devices, unit, label, metricKey }) {
  
  const selectedSensors = sensors.filter(s => selected.includes(s.device_id));
  
  return (
    <div>
      {/* Sensor Selection */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <span className="block text-sm font-semibold text-gray-700 mb-3">Select Sensors:</span>
        
        {sensors.length === 0 ? (
          <p className="text-sm text-gray-500">No {label.toLowerCase()} sensors available</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {sensors.map((sensor, idx) => (
              <label 
                key={sensor.device_id} 
                className="flex items-center gap-2 text-sm cursor-pointer hover:bg-white p-2 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(sensor.device_id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelected([...selected, sensor.device_id]);
                    } else {
                      setSelected(selected.filter(id => id !== sensor.device_id));
                    }
                  }}
                  className="rounded w-4 h-4 flex-shrink-0"
                />
                <span 
                  style={{ color: colors[idx % colors.length] }} 
                  className="font-medium truncate"
                  title={sensor.name}
                >
                  {sensor.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>


      {/* Chart */}
      {selected.length === 0 ? (
        <div className="text-sm text-gray-500 py-12 text-center bg-gray-50 rounded-lg">
          <p className="text-lg mb-2">📊 Select sensors above</p>
          <p>Choose at least one {label.toLowerCase()} sensor to view data</p>
        </div>
      ) : history.length === 0 ? (
        <div className="text-sm text-gray-500 py-12 text-center bg-gray-50 rounded-lg">
          <p className="text-lg mb-2">⏳ Waiting for data...</p>
          <p>Telemetry will appear here once sensors send data</p>
        </div>
      ) : (
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={history} margin={{ top: 10, right: 30, left: 0, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-35}
                textAnchor="end"
                height={70}
                interval="preserveStartEnd"
              />
              <YAxis 
                label={{ 
                  value: `${label} (${unit})`, 
                  angle: -90, 
                  position: 'insideLeft',
                  style: { fontSize: 12, fill: '#6b7280' }
                }}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
                formatter={(value) => value !== null && value !== undefined ? [`${value.toFixed(2)}${unit}`, ''] : ['N/A', '']}
                labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '10px' }}
                iconType="line"
              />
              {selected.map((sensorId) => {
                const sensor = devices.find(d => d.device_id === sensorId);
                const sensorColor = getSensorColor(sensorId, sensors, colors);
                return (
                  <Line
                    key={sensorId}
                    type="monotone"
                    dataKey={sensorId}
                    stroke={sensorColor}
                    strokeWidth={2.5}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                    name={sensor?.name || sensorId}
                    connectNulls
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}


      {/* Summary Cards */}
      {selectedSensors.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {selectedSensors.map((sensor) => {
            const sensorColor = getSensorColor(sensor.device_id, sensors, colors);
            const currentValue = sensor.lastTelemetry?.[metricKey];
            
            return (
              <div key={sensor.device_id} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="text-xs text-gray-600 truncate mb-2" title={sensor.name}>
                  {sensor.name}
                </div>
                <div 
                  className="text-2xl font-bold"
                  style={{ color: sensorColor }}
                >
                  {currentValue !== undefined && currentValue !== null ? `${currentValue.toFixed(1)}${unit}` : 'N/A'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// Motion Tab Content (Bar Chart)
function MotionTabContent({ sensors, selected, setSelected, history, colors, devices }) {
  
  const selectedSensors = sensors.filter(s => selected.includes(s.device_id));
  
  return (
    <div>
      {/* Sensor Selection */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <span className="block text-sm font-semibold text-gray-700 mb-3">Select Sensors:</span>
        
        {sensors.length === 0 ? (
          <p className="text-sm text-gray-500">No motion sensors available</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {sensors.map((sensor, idx) => (
              <label 
                key={sensor.device_id} 
                className="flex items-center gap-2 text-sm cursor-pointer hover:bg-white p-2 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(sensor.device_id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelected([...selected, sensor.device_id]);
                    } else {
                      setSelected(selected.filter(id => id !== sensor.device_id));
                    }
                  }}
                  className="rounded w-4 h-4 flex-shrink-0"
                />
                <span 
                  style={{ color: colors[idx % colors.length] }} 
                  className="font-medium truncate"
                  title={sensor.name}
                >
                  {sensor.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>


      {/* Chart */}
      {selected.length === 0 ? (
        <div className="text-sm text-gray-500 py-12 text-center bg-gray-50 rounded-lg">
          <p className="text-lg mb-2">📊 Select sensors above</p>
          <p>Choose at least one motion sensor to view data</p>
        </div>
      ) : history.length === 0 ? (
        <div className="text-sm text-gray-500 py-12 text-center bg-gray-50 rounded-lg">
          <p className="text-lg mb-2">⏳ Waiting for data...</p>
          <p>Motion events will appear here once sensors send data</p>
        </div>
      ) : (
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={history} margin={{ top: 10, right: 30, left: 0, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-35}
                textAnchor="end"
                height={70}
                interval="preserveStartEnd"
              />
              <YAxis 
                label={{ 
                  value: 'Motion Detected', 
                  angle: -90, 
                  position: 'insideLeft',
                  style: { fontSize: 12, fill: '#6b7280' }
                }}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                domain={[0, 1]}
                ticks={[0, 1]}
                tickFormatter={(value) => value === 1 ? 'Yes' : 'No'}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
                formatter={(value) => [value === 1 ? 'Detected' : 'None', '']}
                labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '10px' }}
                iconType="square"
              />
              {selected.map((sensorId) => {
                const sensor = devices.find(d => d.device_id === sensorId);
                const sensorColor = getSensorColor(sensorId, sensors, colors);
                return (
                  <Bar
                    key={sensorId}
                    dataKey={sensorId}
                    fill={sensorColor}
                    name={sensor?.name || sensorId}
                    radius={[4, 4, 0, 0]}
                  />
                );
              })}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}


      {/* Summary Cards */}
      {selectedSensors.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {selectedSensors.map((sensor) => {
            const sensorColor = getSensorColor(sensor.device_id, sensors, colors);
            const motionDetected = sensor.lastTelemetry?.motion_detected;
            
            return (
              <div key={sensor.device_id} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="text-xs text-gray-600 truncate mb-2" title={sensor.name}>
                  {sensor.name}
                </div>
                <div 
                  className="text-lg font-bold flex items-center gap-2"
                  style={{ color: sensorColor }}
                >
                  {motionDetected !== undefined && motionDetected !== null
                    ? (motionDetected ? '✅ Detected' : '⭕ None')
                    : 'N/A'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
