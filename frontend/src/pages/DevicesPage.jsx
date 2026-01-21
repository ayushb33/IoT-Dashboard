import React, { useState, useEffect, useCallback, useContext } from 'react';
import { deviceAPI } from '../services/api';
import { SocketContext } from '../context/SocketContext.jsx';
import socketService from '../services/socketService';


export default function DevicesPage() {
  const socket = useContext(SocketContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchDevices();
  }, []);


  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await deviceAPI.getDevices(1, 100);
      
      console.log("Full API Response:", response);

      const fetchedDevices = response.data?.data?.devices || response.data?.devices || [];
      
      setDevices([...fetchedDevices]); 
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };


// Real-time telemetry updates
const handleTelemetry = useCallback((payload) => {
  setDevices((prev) =>
    prev.map((d) =>
      d.device_id === payload.device_id
        ? { 
            ...d, 
            telemetry: payload.metrics || payload.data,
            lastTelemetry: payload.metrics,
            lastUpdate: payload.timestamp,
            battery: payload.battery_level || d.battery,
            battery_level: payload.battery_level || d.battery_level,
            state: d.state || {} // ADD THIS LINE
          }
        : d
    )
  );
}, []);

// Real-time status updates
const handleStatus = useCallback((payload) => {
  setDevices((prev) =>
    prev.map((d) =>
      d.device_id === payload.device_id 
        ? { 
            ...d, 
            status: payload.status,
            battery: payload.battery_level || d.battery,
            battery_level: payload.battery_level || d.battery_level,
            state: d.state || {} // ADD THIS LINE
          } 
        : d
    )
  );
}, []);




  // Setup WebSocket listeners
  useEffect(() => {
    if (!socket) {
      console.log('⚠️ Socket is null, waiting for connection...');
      return;
    }

    console.log('✅ Socket connected on Devices page');
    
    const unsubTelemetry = socketService.on('telemetry', handleTelemetry);
    const unsubStatus = socketService.on('status', handleStatus);
    
    return () => {
      console.log('🧹 Cleaning up socket listeners (Devices page)');
      unsubTelemetry();
      unsubStatus();
    };
  }, [socket, handleTelemetry, handleStatus]);


  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Devices ({devices?.length || 0})</h1>

      {loading ? (
        <div className="flex justify-center py-10">Loading devices...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Battery</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(devices) && devices.length > 0 ? (
                devices.map((device) => (
                  <tr key={device.device_id || device.id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium">{device.name || "Unnamed Device"}</td>
                    <td className="px-6 py-3 text-gray-500">{device.type}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                        device.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {device.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">{device.battery_level ? device.battery_level.toFixed(1) : 'N/A'}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-10 text-gray-400">
                    No devices found. Check backend logs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
