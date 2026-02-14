
# SwaraOS - Advanced Panchang & Swara Yoga App

SwaraOS is a location-based Vedic Astrology application that provides high-precision Panchang data and tools for Swara Yoga practices.

## Features

- **Real-time Panchang**: Tithi, Nakshatra, Yoga, Karana using **Lahiri Ayanamsa**.
- **Astronomical Accuracy**: Powered by **Swiss Ephemeris** (via WASM) and `suncalc`.
- **Location-Based**: Auto-detects GPS location for precise Sunrise/Sunset and Ascendant calculations.
- **Swara Yoga Tools**: Integrated Breathing Tracker (Prana Flow) for Nadi Shodhana.
- **Cross-Platform**: Built with React Native (Expo) for Android and iOS.

## Prerequisites

- Node.js (v18 or higher)
- Expo Go app on your mobile device (or Android Emulator/iOS Simulator)

## Installation & Running

### 1. Backend Setup

The backend handles the heavy astronomical calculations.

```bash
cd swara-os/backend
npm install
npm start
```

The server runs on `http://localhost:3000`.

### 2. Mobile App Setup

The frontend is a React Native app.

```bash
cd swara-os/mobile
npm install
npx expo start
```

- Scan the QR code with Expo Go (Android/iOS).
- Press `a` to run on Android Emulator.
- Press `i` to run on iOS Simulator.

**Important Note for Physical Devices:**
If running on a physical phone, you must update the API URL in `swara-os/mobile/src/api/client.js` to your computer's local IP address (e.g., `http://192.168.1.5:3000/api/v1`).
For Android Emulator, `http://10.0.2.2:3000/api/v1` is pre-configured.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design decisions.
