import React from 'react';

const DEVICE_ICONS = {
  temperature: '🌡️',
  humidity: '💧',
  motion: '👁️',
  light: '💡',
  lock: '🔒',
  gps: '📍',
};

function DeviceCard({ device }) {
  const getDeviceIcon = () => {
    return DEVICE_ICONS[device.type] || '📟';
  };

  const getBatteryColor = (level) => {
    if (level > 50) return 'text-green-600';
    if (level > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderMotionStatus = () => {
    if (device.type !== 'motion') return null;
    
    const motionDetected = device.telemetry?.motion_detected === true || 
                          device.telemetry?.motion_detected === 'true' ||
                          device.telemetry?.motion_detected === 1;
    
    return (
      <div className="mt-3 pt-3 border-t">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Motion Status</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
            motionDetected 
              ? 'bg-red-100 text-red-700' 
              : 'bg-green-100 text-green-700'
          }`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
            {motionDetected ? '🚨 DETECTED' : '✓ Clear'}
          </span>
        </div>
      </div>
    );
  };

  const renderTelemetry = () => {
    if (!device.telemetry || Object.keys(device.telemetry).length === 0) {
      return null;
    }

    // Filter out motion_detected from telemetry (we display it separately)
    const filteredTelemetry = Object.entries(device.telemetry).filter(
      ([key]) => key !== 'motion_detected'
    );

    if (filteredTelemetry.length === 0) return null;

    // ✅ Helper function to format values (handles objects like GPS coordinates)
    const formatValue = (key, value) => {
      // Handle null/undefined
      if (value === null || value === undefined) return 'N/A';
      
      // Handle GPS coordinates object
      if (typeof value === 'object' && value !== null) {
        if (value.lat !== undefined && value.lng !== undefined) {
          return `${value.lat.toFixed(5)}°, ${value.lng.toFixed(5)}°`;
        }
        // Other objects - stringify them
        return JSON.stringify(value);
      }
      
      // Handle numbers
      if (typeof value === 'number') {
        return value.toFixed(1);
      }
      
      // Default - convert to string
      return String(value);
    };

    // ✅ Helper function to get unit
    const getUnit = (key) => {
      if (key === 'temperature') return '°C';
      if (key === 'humidity') return '%';
      if (key === 'gps') return '';
      return '';
    };

    return (
      <div className="space-y-2 mt-3 pt-3 border-t">
        {filteredTelemetry.map(([key, value]) => (
          <div key={key} className="flex justify-between items-center">
            <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
            <span className="font-medium">
              {formatValue(key, value)}{getUnit(key)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{getDeviceIcon()}</span>
          <div>
            <h3 className="font-semibold text-lg">{device.name}</h3>
            <p className="text-sm text-gray-500">{device.location || 'Unknown'}</p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
            device.status === 'online'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-current"></span>
          {device.status === 'online' ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="space-y-3">
        {device.battery !== undefined && (
          <div className="flex justify-between items-center">
            <span className="text-gray-600 flex items-center gap-1">
              🔋 Battery
            </span>
            <span className={`font-medium ${getBatteryColor(device.battery)}`}>
              {device.battery.toFixed(1)}%
            </span>
          </div>
        )}

        {renderMotionStatus()}
        {renderTelemetry()}
      </div>

      <div className="mt-4 pt-4 border-t text-center">
        <span className="text-xs text-gray-400 italic">Read-only device</span>
      </div>

      {device.lastUpdate && (
        <div className="mt-3 text-xs text-gray-400 text-center">
          Last update: {new Date(device.lastUpdate).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}

export default DeviceCard;
