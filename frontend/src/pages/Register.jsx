import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/auth/register', formData);
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            alert(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <form onSubmit={handleSubmit} className="p-8 bg-white shadow-md rounded-lg w-96">
                <h2 className="text-2xl font-bold mb-6">Create Account</h2>
                <input type="text" placeholder="Username" className="w-full p-2 mb-4 border rounded" 
                    onChange={e => setFormData({...formData, username: e.target.value})} required />
                <input type="email" placeholder="Email" className="w-full p-2 mb-4 border rounded" 
                    onChange={e => setFormData({...formData, email: e.target.value})} required />
                <input type="password" placeholder="Password" className="w-full p-2 mb-4 border rounded" 
                    onChange={e => setFormData({...formData, password: e.target.value})} required />
                <button className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Register</button>
                <p className="mt-4 text-sm text-center">
                    Already have an account? <Link to="/login" className="text-blue-500">Login here</Link>
                </p>
            </form>
        </div>
    );
};

export default Register;
