// context/DevicesContext.jsx
import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { deviceAPI } from '../services/api';
import { SocketContext } from './SocketContext';
import socketService from '../services/socketService';

export const DevicesContext = createContext();

export function DevicesProvider({ children }) {
  const socket = useContext(SocketContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load devices once when provider mounts
  useEffect(() => {
    loadDevices();
  }, []);

  // Set up socket listeners
  const handleTelemetry = useCallback((data) => {
    console.log('📊 Telemetry received:', data);
    setDevices(prev =>
      prev.map(d =>
        d.device_id === data.device_id
          ? { ...d, lastTelemetry: data.metrics, lastUpdate: data.timestamp }
          : d
      )
    );
  }, []);

  const handleStatus = useCallback((data) => {
    console.log('🔄 Status update received:', data);
    setDevices(prev =>
      prev.map(d =>
        d.device_id === data.device_id ? { ...d, status: data.status } : d
      )
    );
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

  const loadDevices = async () => {
    try {
      console.log('🔄 Loading devices from DevicesContext...');
      const res = await deviceAPI.getDevices(1, 100);
      const devicesList = res.data.data.devices;
      console.log('✅ Devices loaded:', devicesList.length);
      setDevices(devicesList);
    } catch (e) {
      console.error('❌ Error loading devices:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DevicesContext.Provider value={{ devices, loading, refreshDevices: loadDevices }}>
      {children}
    </DevicesContext.Provider>
  );
}
