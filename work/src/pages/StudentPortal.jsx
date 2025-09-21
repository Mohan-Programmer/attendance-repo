// src/components/StudentPortal.jsx
import React, { useState, useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const BASE_URL = "http://localhost:8080/attendance";

function StudentPortal() {
  const [studentId, setStudentId] = useState("S001");
  const [classId, setClassId] = useState("CSE101");
  const [deviceId, setDeviceId] = useState("DEVICE123");
  const [message, setMessage] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  // Get current location
  const updateLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
        },
        (err) => console.error("GPS Error:", err),
        { enableHighAccuracy: true }
      );
    }
  };

  useEffect(() => {
    updateLocation();
    const interval = setInterval(updateLocation, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle scanned QR
  const handleScan = async (qrToken) => {
    if (!latitude || !longitude) {
      setMessage("⏳ Waiting for location...");
      return;
    }

    try {
      const response = await axios.post(`${BASE_URL}/validate`, null, {
        params: {
          token: qrToken,
          studentId,
          classId,
          deviceId,
          latitude,
          longitude,
          // ❌ Removed teacherLat and teacherLon here
        },
      });
      setMessage(response.data);
    } catch (err) {
      console.error(err);
      setMessage("❌ Attendance validation failed");
    }
  };

  // QR Scanner
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 250 });
    scanner.render(handleScan, (err) => console.warn(err));
    return () => scanner.clear().catch((e) => console.warn(e));
  }, []);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="bg-white shadow-lg rounded-4 p-5 mx-auto" style={{ maxWidth: "600px", width: "100%" }}>
        <h2 className="text-center text-primary fw-bold mb-4">
          🎓 Student Attendance Portal
        </h2>

        {/* Student Info Inputs */}
        <div className="mb-3">
          <label className="form-label fw-semibold">Student ID</label>
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="form-control"
          />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Class ID</label>
          <input
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="form-control"
          />
        </div>

        {/* Location Info */}
        {latitude && longitude && (
          <div className="alert alert-info small mt-3">
            📍 Current Location:{" "}
            <strong>
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </strong>
          </div>
        )}

        {/* QR Scanner */}
        <div
          id="reader"
          className="border rounded p-2 d-flex justify-content-center align-items-center mt-4"
          style={{ width: "100%", height: "280px" }}
        ></div>

        {/* Status Message */}
        {message && (
          <div
            className={`mt-4 alert text-center fw-semibold ${
              message.includes("❌") || message.includes("⚠️")
                ? "alert-danger"
                : "alert-success"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentPortal;