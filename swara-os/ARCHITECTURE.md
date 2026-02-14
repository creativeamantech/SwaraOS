
# Architecture Document

## Overview

The application is split into two layers:
1. **Backend Service (`backend/`)**: Responsible for high-precision astronomical calculations and data serving.
2. **Mobile Frontend (`mobile/`)**: Responsible for user interaction, location sensing, and display.

## Backend Architecture

### Core Logic
The core logic resides in `PanchangService`. It utilizes:
- **Swiss Ephemeris (WASM)** via `swisseph-wasm`: This provides the most accurate astronomical data available for JS environments. We use the Moshier Ephemeris (`SEFLG_MOSEPH`) mode for portability and to avoid large file dependencies in the repository, while maintaining high precision for planetary positions.
- **SunCalc**: Used as a reliable fallback for Sunrise/Sunset calculations, ensuring robust performance even if complex ephemeris calculations encounter edge cases.
- **Lahiri Ayanamsa**: Specifically configured (`SE_SIDM_LAHIRI`) to ensure Vedic accuracy.

### API Layer
- **Express.js**: RESTful API endpoints for `/panchang` and `/planets`.
- **Stateless**: The server is stateless, calculating data on-demand based on query parameters (lat, lon, date).

## Frontend Architecture

### Technology Stack
- **React Native (Expo)**: Cross-platform framework for rapid development and native capabilities.
- **Context API**: `LocationContext` manages the global state of the user's location.
- **React Navigation**: Stack navigation for seamless transitions between Dashboard, Details, and Tools.

### Scalability for Swara Yoga
The app is designed with modularity in mind:
- **Tools Module**: `BreathingTracker` is implemented as a standalone component/screen. New tools (e.g., Tattva Notification, Sound Therapy) can be added as new screens under the `Tools` navigation stack.
- **Background Services**: Future implementation can leverage Expo's Background Fetch or Task Manager to trigger notifications based on Swara cycles (Tithi changes) without the app being open.

## Data Accuracy Considerations

- **Timezones**: All calculations are performed in UTC and converted to local time only at the display layer using the device's locale or explicit timezone handling if needed.
- **Location**: GPS coordinates are mandatory for accurate Ascendant and Sunrise calculations. The app requests permissions and handles failures gracefully by defaulting to a known location (New Delhi) while alerting the user.

## Offline Capabilities

- Currently designed as **Online-First** to leverage server-side precision.
- **Future Offline Mode**: The `swisseph-wasm` library can be bundled directly into the React Native app (using a WebView bridge or JSI if available) to allow fully offline calculations. This was considered but the server approach was chosen for initial robustness and ease of updates to the calculation engine.
