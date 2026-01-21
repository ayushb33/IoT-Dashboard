import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DevicesPage from './pages/DevicesPage';
import CommandsPage from './pages/CommandsPage';
import ReportsPage from './pages/ReportsPage';
import AnalyticsPage from './pages/Analytics';
import Navbar from './components/Navbar';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <SocketProvider>
                  <div className="flex">
                    <Navbar />
                    <Toaster />
                    <main className="ml-64 flex-1 p-8">
                      <Routes>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="analytics" element={<AnalyticsPage />} />
                        <Route path="/devices" element={<DevicesPage />} />
                        <Route path="/commands" element={<CommandsPage />} />
                        <Route path="/reports" element={<ReportsPage />} />
                      </Routes>
                    </main>
                  </div>
                </SocketProvider>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
