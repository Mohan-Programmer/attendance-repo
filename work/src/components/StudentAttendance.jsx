import React, { useState, useEffect } from "react";
import QrReader from "react-qr-reader"; // ✅ use default import
import { validateAttendanceToken } from "../services/attendanceService";

function StudentAttendance() {
  const [studentId, setStudentId] = useState("S001");
  const [classId, setClassId] = useState("CSE101");
  const [deviceId, setDeviceId] = useState("DEVICE123");
  const [message, setMessage] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  // 1️⃣ Continuously get student's location
  useEffect(() => {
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

    updateLocation();
    const interval = setInterval(updateLocation, 10000);
    return () => clearInterval(interval);
  }, []);

  // 2️⃣ Handle QR scan
  const handleQrScan = async (scannedToken) => {
    if (!scannedToken) return;
    if (!latitude || !longitude) {
      setMessage("⏳ Waiting for GPS location...");
      return;
    }

    try {
      const res = await validateAttendanceToken(
        scannedToken,
        studentId,
        classId,
        deviceId,
        latitude,
        longitude,
        latitude, // replace with teacherLat if needed
        longitude // replace with teacherLon if needed
      );

      setMessage(res.data); // Axios response
    } catch (err) {
      console.error(err);
      setMessage("❌ Attendance validation failed");
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Student Attendance</h2>

      <div>
        <label>Student ID: </label>
        <input value={studentId} onChange={(e) => setStudentId(e.target.value)} />
      </div>
      <div>
        <label>Class ID: </label>
        <input value={classId} onChange={(e) => setClassId(e.target.value)} />
      </div>
      <div>
        <label>Device ID: </label>
        <input value={deviceId} onChange={(e) => setDeviceId(e.target.value)} />
      </div>

      <h4>Scan QR Code</h4>
      <div style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}>
        <QrReader
          delay={500}
          onError={(err) => console.error(err)}
          onScan={(data) => handleQrScan(data)}
          style={{ width: "100%", height: "400px" }} // ✅ fixed height
        />
      </div>

      {message && (
        <p style={{ marginTop: "20px", fontWeight: "bold", color: message.includes("❌") ? "red" : "green" }}>
          {message}
        </p>
      )}
    </div>
  );
}

export default StudentAttendance;
