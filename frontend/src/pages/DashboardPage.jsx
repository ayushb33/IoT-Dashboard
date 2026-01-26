import React, { useContext, useEffect, useState, useCallback } from 'react';
import { SocketContext } from '../context/SocketContext.jsx';
import { deviceAPI } from '../services/api.js';
import socketService from '../services/socketService';
import DeviceCard from '../components/DeviceCard.jsx';
import RealtimeChart from '../components/RealtimeChart.jsx';

export default function DashboardPage() {
  const socket = useContext(SocketContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDevices();
  }, []);

  const mapDeviceData = (device) => {
    let deviceType = device.type;
    if (device.device_id?.startsWith('light_')) {
      deviceType = 'light';
    } else if (device.device_id?.startsWith('lock_')) {
      deviceType = 'lock';
    } else if (device.device_id?.startsWith('temp_')) {
      deviceType = 'temperature';
    } else if (device.device_id?.startsWith('humidity_')) {
      deviceType = 'humidity';
    } else if (device.device_id?.startsWith('motion_')) {
      deviceType = 'motion';
    }

    return {
      id: device.device_id,
      device_id: device.device_id,
      name: device.name,
      type: deviceType,
      location: device.location || 'Unknown',
      status: device.status,
      battery: device.battery_level || 100,
      battery_level: device.battery_level || 100,
      lastUpdate: device.last_seen || device.lastUpdate,
      telemetry: device.lastTelemetry || device.telemetry || {},
      state: device.state || {},
    };
  };

const handleTelemetry = (payload) => {
  console.log('🔥 Handling telemetry update:', payload);
  
  // Handle both array and object formats
  const data = Array.isArray(payload) ? payload[0] : payload;
  
  if (!data || !data.device_id) {
    console.warn('⚠️ Invalid telemetry data:', data);
    return;
  }
  
  setDevices((prev) => {
    console.log('🔍 Searching for device:', data.device_id);
    console.log('📋 Available devices:', prev.map(d => d.device_id));
    
    const updated = prev.map((d) => {
      if (d.device_id === data.device_id) {
        console.log(`✅ UPDATING device ${data.device_id}:`, {
          oldTelemetry: d.telemetry,
          newTelemetry: data.metrics,
          oldBattery: d.battery,
          newBattery: data.battery_level
        });
        
        return { 
          ...d, 
          telemetry: data.metrics || data.data || d.telemetry,
          lastTelemetry: data.metrics || data.data,
          lastUpdate: new Date().toISOString(), // ✅ Force new timestamp
          battery: data.battery_level !== undefined ? data.battery_level : d.battery,
          battery_level: data.battery_level !== undefined ? data.battery_level : d.battery_level,
          status: 'online',
          last_seen: new Date().toISOString()
        };
      }
      return d;
    });
    
    console.log('🎯 Updated devices count:', updated.filter(d => d.lastUpdate).length);
    return updated;
  });
};

const handleStatus = (payload) => {
  console.log('🔄 Handling status update:', payload);
  
  const data = Array.isArray(payload) ? payload[0] : payload;
  
  setDevices((prev) =>
    prev.map((d) =>
      d.device_id === data.device_id 
        ? { 
            ...d, 
            status: data.status,
            battery: data.battery_level !== undefined ? data.battery_level : d.battery,
            battery_level: data.battery_level !== undefined ? data.battery_level : d.battery_level,
            last_seen: new Date().toISOString(),
            lastUpdate: new Date().toISOString() // ✅ Force update
          } 
        : d
    )
  );
};

const handleDeviceStateChange = (deviceId, newState) => {
  setDevices((prev) =>
    prev.map((d) =>
      d.id === deviceId || d.device_id === deviceId
        ? { ...d, state: newState, lastUpdate: new Date().toISOString() }
        : d
    )
  );
};

useEffect(() => {
  if (!socket) {
    console.log('⚠️ Socket is null, waiting for connection...');
    return;
  }

  console.log('✅ Socket connected, setting up listeners');
  
  const unsubTelemetry = socketService.on('telemetry', handleTelemetry);
  const unsubStatus = socketService.on('status', handleStatus);
  
  return () => {
    console.log('🧹 Cleaning up socket listeners');
    unsubTelemetry();
    unsubStatus();
  };
}, [socket]); // ✅ Only depend on socket, not the handlers

  const loadDevices = async () => {
    try {
      console.log('🔄 Fetching devices...');
      const res = await deviceAPI.getDevices(1, 100);
      
      const devicesList = res.data.data.devices;
      console.log('✅ Devices loaded:', devicesList.length);
      
      const mappedDevices = devicesList.map(mapDeviceData);
      setDevices(mappedDevices);
    } catch (e) {
      console.error('❌ Error loading devices:', e);
    } finally {
      setLoading(false);
    }
  };

  const online = devices.filter((d) => d.status === 'online').length;
  const offline = devices.filter((d) => d.status === 'offline').length;
  const lowBattery = devices.filter((d) => d.battery < 20).length;

  return (
    <div className="p-8">
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard title="Total Devices" value={devices.length} color="blue" />
        <StatCard title="Online" value={online} color="green" />
        <StatCard title="Offline" value={offline} color="red" />
        <StatCard title="Low Battery" value={lowBattery} color="yellow" />
      </div>

      {loading ? (
        <p>Loading devices…</p>
      ) : (
        <>
          <h2 className="mb-3 text-xl font-semibold">Devices</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {devices.map((d) => (
              <DeviceCard key={`${d.device_id}-${d.lastUpdate || Date.now()}`} device={d} onStateChange={handleDeviceStateChange}/>
            ))}
          </div>

          <h2 className="mt-8 mb-3 text-xl font-semibold">Real‑Time Telemetry</h2>
          <div className="rounded-lg bg-white p-4 shadow">
            <RealtimeChart devices={devices} />
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800'
  };
  return (
    <div className={`rounded-lg p-4 ${colorMap[color]}`}>
      <p className="text-xs font-medium uppercase tracking-wide">{title}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
