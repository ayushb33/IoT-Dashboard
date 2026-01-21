import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import socketService from '../services/socketService';

export default function Navbar() {
  const { auth, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log('🚪 Logging out...');
    
    // Disconnect socket first
    socketService.disconnect();
    
    // Clear auth state and localStorage
    logout();
    
    // Force navigation to login
    setTimeout(() => {
      navigate('/login', { replace: true });
      window.location.reload(); // Force reload to clear any stuck state
    }, 100);
  };

  const linkClasses =
    'block rounded px-4 py-2 text-sm hover:bg-gray-800 transition-colors';

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gray-900 p-6 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">IoT Dashboard</h1>
        <p className="mt-1 text-xs text-gray-400">{auth?.user?.email}</p>
      </div>
      <nav className="space-y-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `${linkClasses} ${isActive ? 'bg-gray-800' : ''}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `${linkClasses} ${isActive ? 'bg-gray-800' : ''}`
          }
        >
          Analytics
        </NavLink>
        <NavLink
          to="/devices"
          className={({ isActive }) =>
            `${linkClasses} ${isActive ? 'bg-gray-800' : ''}`
          }
        >
          Devices
        </NavLink>
        <NavLink
          to="/commands"
          className={({ isActive }) =>
            `${linkClasses} ${isActive ? 'bg-gray-800' : ''}`
          }
        >
          Commands
        </NavLink>
        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `${linkClasses} ${isActive ? 'bg-gray-800' : ''}`
          }
        >
          Reports
        </NavLink>
      </nav>
      <button
        onClick={handleLogout}
        className="mt-8 w-full rounded bg-red-500 py-2 text-sm font-semibold hover:bg-red-600"
      >
        Logout
      </button>
    </aside>
  );
}
