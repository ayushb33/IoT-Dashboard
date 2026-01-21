import React, { useState, useEffect } from 'react';
import { deviceAPI, reportAPI } from '../services/api';

export default function ReportsPage() {
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportType, setReportType] = useState('telemetry');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDevices();
    
    // Set default dates (last 7 days)
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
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
      setError('Failed to load devices');
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedDeviceId || !startDate || !endDate) {
      setError('Please select a device and date range');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const params = {
        device_id: selectedDeviceId,
        start_date: startDate,
        end_date: endDate,
        type: reportType
      };

      console.log('📊 Generating report with params:', params);
      
      const response = await reportAPI.generate(params);
      console.log('✅ Report generated:', response.data);
      
      setReportData(response.data.data);
    } catch (err) {
      console.error('❌ Report generation error:', err);
      setError(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    if (!selectedDeviceId || !startDate || !endDate) {
      setError('Please select a device and date range');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const params = {
        device_id: selectedDeviceId,
        start_date: startDate,
        end_date: endDate,
        type: reportType
      };

      console.log('📥 Exporting CSV with params:', params);

      const response = await reportAPI.exportCSV(params);
      
      // Create a blob from the response
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      
      // Create a download link and click it
      const link = document.createElement('a');
      link.href = url;
      link.download = `report_${selectedDeviceId}_${startDate}_to_${endDate}.csv`;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ CSV exported successfully');
    } catch (err) {
      console.error('❌ CSV export error:', err);
      setError(err.response?.data?.message || 'Failed to export CSV');
    } finally {
      setLoading(false);
    }
  };

  const selectedDevice = devices.find(d => d.device_id === selectedDeviceId);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Reports</h1>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Generate Report</h2>
        
        {error && (
          <div className="mb-4 rounded bg-red-100 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Device Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Device</label>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Devices</option>
              {devices.map(device => (
                <option key={device.device_id} value={device.device_id}>
                  {device.name} ({device.type})
                </option>
              ))}
            </select>
          </div>

          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="telemetry">Telemetry Data</option>
              <option value="commands">Command History</option>
              <option value="status">Status Changes</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          
          <button
            onClick={handleExportCSV}
            disabled={loading}
            className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Report Data Display */}
      {reportData && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Report Results</h2>
          
          {/* Summary Stats */}
          {reportData.summary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Total Records</p>
                <p className="text-2xl font-bold text-blue-600">
                  {reportData.summary.total_records || 0}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Device</p>
                <p className="text-lg font-bold text-green-600">
                  {selectedDevice?.name || 'All Devices'}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Date Range</p>
                <p className="text-sm font-bold text-purple-600">
                  {startDate} to {endDate}
                </p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Report Type</p>
                <p className="text-lg font-bold text-yellow-600 capitalize">
                  {reportType}
                </p>
              </div>
            </div>
          )}

          {/* Data Table */}
          {reportData.records && reportData.records.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Device
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Data
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportData.records.slice(0, 50).map((record, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.timestamp || record.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {record.device_id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {JSON.stringify(record.metrics || record.command || record.status, null, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {reportData.records.length > 50 && (
                <p className="text-sm text-gray-500 mt-4 text-center">
                  Showing first 50 records of {reportData.records.length}. Export CSV to view all.
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No data found for the selected criteria
            </p>
          )}
        </div>
      )}
    </div>
  );
}
