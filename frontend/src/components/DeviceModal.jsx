import React, { useState } from 'react';

export default function DeviceModal({ device, onClose, onSave }) {
    // If device is passed, we are in Edit mode, otherwise Add mode
    const [formData, setFormData] = useState(device || {
        device_id: '',
        device_name: '',
        device_type: 'temperature_sensor',
        location: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData.device_id, formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{device ? 'Edit Device' : 'Register New Device'}</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Device ID</label>
                        <input 
                            type="text" 
                            disabled={!!device}
                            placeholder="e.g., sensor_01"
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                            value={formData.device_id}
                            onChange={(e) => setFormData({...formData, device_id: e.target.value})}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Device Name</label>
                        <input 
                            type="text" 
                            placeholder="e.g., Living Room Sensor"
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-blue-500"
                            value={formData.device_name}
                            onChange={(e) => setFormData({...formData, device_name: e.target.value})}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input 
                            type="text" 
                            placeholder="e.g., Ground Floor"
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-blue-500"
                            value={formData.location}
                            onChange={(e) => setFormData({...formData, location: e.target.value})}
                        />
                    </div>

                    <div className="flex justify-end space-x-3 pt-6">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                        >
                            {device ? 'Update' : 'Register'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
