# 🌐 IoT Device Management System

<div align="center">

![IoT Platform](https://img.shields.io/badge/IoT-Platform-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-blue)
![Docker](https://img.shields.io/badge/docker-ready-blue)

**A real-time IoT device monitoring and management platform with WebSocket support, interactive analytics, and comprehensive device control.**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [API](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Environment Setup](#-environment-setup)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [WebSocket Events](#-websocket-events)
- [Usage Guide](#-usage-guide)
- [Docker Commands](#-docker-commands)
- [Troubleshooting](#-troubleshooting)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Support](#-support)

---

## 🎯 Overview

The IoT Device Management System is a comprehensive full-stack application designed to monitor, manage, and analyze IoT devices in real-time. Built with modern technologies, it provides a scalable solution for managing various IoT device types including temperature sensors, humidity sensors, motion detectors, smart lights, and door locks.

### Why This Project?

- **Real-time Monitoring**: WebSocket-based live updates ensure you never miss critical device events
- **Scalable Architecture**: Microservices-ready design with Docker containerization
- **Data-Driven Insights**: Advanced analytics with time-series charts and export capabilities
- **Developer-Friendly**: Clean code structure, comprehensive API, and detailed documentation
- **Production-Ready**: Secure authentication, error handling, and production deployment guides

---

## ✨ Features

### 🖥️ Dashboard
- ✅ Real-time device status monitoring with live indicators
- ✅ Instant telemetry data updates (temperature, humidity, motion detection)
- ✅ Quick stats overview cards (total devices, online/offline, battery alerts)
- ✅ Visual device cards with emoji icons and color-coded status
- ✅ Live telemetry charts with automatic refresh
- ✅ Battery health monitoring with color indicators

### 📊 Analytics Dashboard
- ✅ **Interactive Time-Series Charts**:
  - Temperature & humidity trends (line chart)
  - Device availability over time (area chart)
  - Motion detection event frequency (bar chart)
  - Battery level distribution across devices (bar chart)
- ✅ **Flexible Time Ranges**: 24 hours, 7 days, 30 days views
- ✅ **Export Functionality**:
  - Export complete device list as CSV
  - Export telemetry historical data as CSV
  - Generate comprehensive PDF analytics reports
- ✅ **Detailed Statistics**:
  - Device type breakdown with visual progress bars
  - Battery health categories (Excellent, Good, Fair, Low)
  - Top 5 most active devices by last activity
  - System health summary dashboard

### 🔧 Device Management
- ✅ Grid-based device card layout with responsive design
- ✅ Real-time status updates (online/offline) via WebSocket
- ✅ Battery level monitoring with color-coded warnings
- ✅ Device-specific telemetry display (temperature, humidity, motion)
- ✅ Read-only sensor information for data integrity
- ✅ Location-based device organization
- ✅ Last activity timestamps for each device

### 🔐 Authentication & Security
- ✅ Secure JWT-based authentication system
- ✅ Access token and refresh token mechanism
- ✅ Protected API routes with middleware
- ✅ Automatic token refresh on expiration
- ✅ Secure password hashing with bcrypt
- ✅ Auto-logout on session expiration

### ⚡ Real-time Features
- ✅ WebSocket connections using Socket.IO
- ✅ Automatic reconnection on connection loss
- ✅ Real-time telemetry data streaming
- ✅ Instant status change notifications
- ✅ Live chart updates without page refresh
- ✅ Device event broadcasting to all connected clients

---

## 🛠️ Tech Stack

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime environment |
| **Express.js** | 4.18+ | Web application framework |
| **PostgreSQL** | 15+ | Relational database |
| **Socket.IO** | 4.6+ | Real-time bidirectional communication |
| **JWT** | 9.0+ | Secure token-based authentication |
| **bcrypt** | 5.1+ | Password hashing and encryption |
| **Docker** | 20+ | Application containerization |
| **pg** | 8.11+ | PostgreSQL client for Node.js |
| **cors** | 2.8+ | Cross-Origin Resource Sharing |
| **dotenv** | 16.0+ | Environment variable management |

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2+ | UI library for building interfaces |
| **Vite** | 5.0+ | Next-generation frontend build tool |
| **Recharts** | 2.10+ | Composable charting library |
| **Tailwind CSS** | 3.4+ | Utility-first CSS framework |
| **Axios** | 1.6+ | Promise-based HTTP client |
| **Socket.IO Client** | 4.6+ | WebSocket client library |
| **React Router** | 6.21+ | Declarative routing for React |
| **React Hot Toast** | 2.4+ | Beautiful toast notifications |
| **Lucide React** | 0.309+ | Modern icon library |
| **date-fns** | 3.0+ | Date utility library |

---

## 📋 Prerequisites

Before you begin, ensure your development environment has:

### Required Software

- **Docker Desktop** (v20.10 or higher)
  - [Download for Windows](https://www.docker.com/products/docker-desktop)
  - [Download for Mac](https://www.docker.com/products/docker-desktop)
  - [Download for Linux](https://docs.docker.com/desktop/install/linux-install/)

- **Git** (latest version)
  - [Download Git](https://git-scm.com/downloads)

### System Requirements

- **RAM**: Minimum 8GB (16GB recommended)
- **Storage**: At least 10GB free disk space
- **OS**: Windows 10+, macOS 10.15+, or Linux (Ubuntu 20.04+)
- **Internet**: Required for initial setup and package downloads

### Optional (for local development without Docker)

- **Node.js** v18+ and npm
  - [Download Node.js](https://nodejs.org/)

- **PostgreSQL** v15+
  - [Download PostgreSQL](https://www.postgresql.org/download/)

---

## 🚀 Quick Start

### Step 1: Clone the Repository
git clone https://github.com/ayushb33/IoT-Dashboard.git
cd iot-device-management



## 🐳 Docker Commands Reference

### Essential Container Management

#### Starting Services

# Start all services (frontend, backend, database)
docker-compose up

# Start in detached mode (run in background)
docker-compose up -d

# Build images and start (use after code changes)
docker-compose up --build

# Stop all running services
docker-compose down

# Restart all services
docker-compose restart

# Restart with rebuild
docker-compose down
docker-compose up --build -d

# View logs from all services
docker-compose logs

# View last N lines of logs
docker-compose logs --tail=50 backend
docker-compose logs --tail=100 frontend