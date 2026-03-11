<p align="center">
  <img src="assets/busify-banner.png" alt="Busify Banner" width="100%">
</p>

# 🚌 Busify — Real-Time Bus Overcrowding Detection System

Busify is a smart transportation monitoring system that helps passengers identify crowded buses in real-time.

The system combines **Computer Vision**, a **Node.js backend**, and a **React Native mobile application** to detect passenger count and display live bus crowd levels and locations.

Using **YOLOv8 object detection**, the system automatically counts passengers inside buses and sends the data to a backend server, allowing users to track buses and crowd status directly from the mobile app.

---

# ✨ Features

### 🚍 Real-Time Passenger Detection

Uses **OpenCV and YOLOv8** to detect and count passengers inside buses.

### 📍 Live Bus Location Tracking

Displays buses on an interactive map using GPS coordinates.

### 📱 Modern Mobile Application

Built with **React Native** for a smooth mobile experience.

Users can:

* View available buses
* Check crowd levels
* Track buses on map
* See detailed bus information

### 🔄 Real-Time Data Sync

**Socket.io** pushes live updates to mobile clients instantly.

### ⚙ Scalable Backend API

Built using **Node.js, Express, and MongoDB** for reliable data management.

---

# 🛠 Technology Stack

## Backend & Computer Vision

* Node.js
* Express.js
* MongoDB
* Mongoose
* Python
* OpenCV
* Ultralytics YOLOv8
* Socket.io

## Mobile Application

* React Native (Expo)
* React Navigation
* React Native Maps
* Axios

---

# 📂 Project Structure

```
Busify/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── detect.py
│   ├── server.js
│   └── yolov8n.pt
│
├── frontend/
│   ├── assets/
│   ├── components/
│   ├── screens/
│   ├── services/
│   ├── styles/
│   └── App.js
│
└── README.md
```

---

# 🚀 Getting Started

## 1️⃣ Prerequisites

Make sure you have installed:

* Node.js (v16+)
* Python (v3.8+)
* MongoDB (Local or Atlas)
* Expo CLI

Install Expo CLI:

```
npm install -g expo-cli
```

Install Python dependencies:

```
pip install ultralytics opencv-python requests
```

---

# ⚙ Backend Setup

Navigate to backend folder:

```
cd backend
```

Install dependencies:

```
npm install
```

Create `.env` file:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start backend server:

```
npm run dev
```

---

# 🤖 Passenger Detection Setup

Run the detection script:

```
python detect.py
```

This script uses **YOLOv8** to detect passengers and send the count to the backend API.

Make sure the backend server is running before starting this script.

---

# 📱 Mobile App Setup

Open a new terminal and navigate to frontend:

```
cd frontend
```

Install dependencies:

```
npm install
```

Start Expo server:

```
expo start
```

Run the app using:

* Expo Go (Android / iOS)
* Android Emulator
* iOS Simulator

---

# 📊 Application Screens

The Busify mobile application includes:

* **Home Screen** — Displays live bus crowd status
* **Buses Screen** — List of available buses
* **Map Screen** — Live bus tracking on map
* **Profile Screen** — User settings and preferences
* **Bus Details Screen** — Detailed bus information

---

# 📝 Note

Some development errors were resolved with the assistance of **Antigravity AI**, which also helped enhance and improve the overall code structure of this project.

---

# 📬 Connect with Me

🐙 GitHub: https://github.com/Surya15062  
💼 LinkedIn: https://linkedin.com/in/s-surya-6b9b6329b 

---

⭐ If you found this project useful, consider giving it a star on GitHub.
