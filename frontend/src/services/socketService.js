import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_APP_WS_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = {};
  }

  connect() {
    if (this.socket) return this.socket;

    console.log('🔌 Connecting to socket:', SOCKET_URL);

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    // Debug: Log ALL raw events from server
    this.socket.onAny((eventName, ...args) => {
      console.log('📨 RAW Socket Event:', eventName, args);
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected, ID:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    this.socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err);
    });

    // Map server events to local events
    this.socket.on('telemetry_update', (data) => {
      console.log('📊 Telemetry update received:', data);
      this.emitLocal('telemetry', data);
    });

    this.socket.on('status_update', (data) => {
      console.log('🔄 Status update received:', data);
      this.emitLocal('status', data);
    });

    this.socket.on('command_response', (data) => {
      console.log('🎯 Command response received:', data);
      this.emitLocal('command', data);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners = {};
    }
  }

  on(event, cb) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
    console.log(`👂 Listener added for event: ${event}`);
    return () => {
      this.listeners[event] = this.listeners[event].filter((fn) => fn !== cb);
      console.log(`🧹 Listener removed for event: ${event}`);
    };
  }

  emitLocal(event, payload) {
    console.log(`📤 Emitting local event: ${event}`, payload);
    const listenersCount = (this.listeners[event] || []).length;
    console.log(`👥 Number of listeners for ${event}:`, listenersCount);
    (this.listeners[event] || []).forEach((cb) => cb(payload));
  }

  // Add method to emit to server
  emit(event, data) {
    if (this.socket) {
      console.log(`📡 Emitting to server: ${event}`, data);
      this.socket.emit(event, data);
    } else {
      console.error('❌ Cannot emit, socket not connected');
    }
  }
}

export default new SocketService();
