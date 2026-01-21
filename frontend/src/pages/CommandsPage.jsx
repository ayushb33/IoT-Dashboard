import React, { useState, useEffect } from 'react';
import { deviceAPI, commandAPI } from '../services/api';
import socketService from '../services/socketService';

export default function CommandsPage() {
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [command, setCommand] = useState('power_on');
  const [parameters, setParameters] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchDevices();
  }, []);

  useEffect(() => {
    socketService.connect();

    const unsubscribe = socketService.on('status', (data) => {
      console.log('✅ Status event received in CommandsPage:', data);
      
      setDevices(prevDevices => 
        prevDevices.map(device => 
          device.device_id === data.device_id 
            ? { ...device, status: data.status } 
            : device
        )
      );
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await deviceAPI.getDevices(1, 100);
      const deviceList = response.data.data.devices;
      setDevices(deviceList);
      
      if (deviceList && deviceList.length > 0) {
        setSelectedDeviceId(deviceList[0].device_id);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const handleSendCommand = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const params = parameters ? JSON.parse(parameters) : {};
      const response = await commandAPI.send(selectedDeviceId, command, params);
      setResult({ success: true, message: 'Command sent successfully', data: response.data });
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.message || 'Error sending command' });
    } finally {
      setLoading(false);
    }
  };

  const selectedDevice = devices.find(d => d.device_id === selectedDeviceId);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Send Commands</h1>

      {selectedDevice && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h2 className="font-semibold text-blue-900 mb-2">Selected Device Status</h2>
          <div className="flex items-center gap-3">
            <span className="font-medium">{selectedDevice.name}</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedDevice.status === 'online' 
                ? 'bg-green-200 text-green-800' 
                : 'bg-red-200 text-red-800'
            }`}>
              {selectedDevice.status === 'online' ? '🟢 Online' : '🔴 Offline'}
            </span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <form onSubmit={handleSendCommand} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Device</label>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              {devices.map(device => (
                <option key={device.device_id} value={device.device_id}>
                  {device.name} - {device.status === 'online' ? '🟢 Online' : '🔴 Offline'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Command</label>
            <select
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="power_on">Power On</option>
              <option value="power_off">Power Off</option>
              <option value="set_brightness">Set Brightness</option>
              <option value="lock">Lock</option>
              <option value="unlock">Unlock</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Parameters (JSON)</label>
            <textarea
              value={parameters}
              onChange={(e) => setParameters(e.target.value)}
              placeholder='{"brightness": 80}'
              className="w-full px-4 py-2 border border-gray-300 rounded-lg h-24 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Command'}
          </button>
        </form>

        {result && (
          <div className={`mt-4 p-4 rounded ${result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {result.message}
          </div>
        )}
      </div>
    </div>
  );
}
