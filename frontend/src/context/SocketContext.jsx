import React, { createContext, useEffect, useState, useContext } from 'react';
import socketService from '../services/socketService';
import { AuthContext } from './AuthContext.jsx';

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { auth } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!auth) {
      socketService.disconnect();
      setSocket(null);
      return;
    }
    const instance = socketService.connect();
    setSocket(instance);
    return () => socketService.disconnect();
  }, [auth]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}
