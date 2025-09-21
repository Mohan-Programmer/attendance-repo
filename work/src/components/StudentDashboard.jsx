import React, { useState, useEffect } from "react";
import { fetchLatestQr, validateAttendanceToken } from "../services/api";

const StudentDashboard = ({ studentId, classId, deviceId }) => {
  const [qrToken, setQrToken] = useState(null);
  const [status, setStatus] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  // Get geolocation
  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("Geolocation not supported.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
      },
      () => setStatus("Geolocation access denied.")
    );
  }, []);

  // Poll latest QR every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetchLatestQr(classId);
        if (res.data.token && res.data.token !== qrToken) {
          setQrToken(res.data.token);
          submitAttendance(res.data.token);
        }
      } catch (err) {
        console.error(err);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [qrToken, classId]);

  const submitAttendance = async (token) => {
    if (!latitude || !longitude) {
      setStatus("Waiting for geolocation...");
      return;
    }
    try {
      const res = await validateAttendanceToken(token, studentId, classId, deviceId, latitude, longitude);
      setStatus(res.data);
    } catch (err) {
      console.error(err);
      setStatus("Failed to submit attendance.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Student Dashboard</h2>
      <p>Student ID: {studentId}</p>
      <p>Class ID: {classId}</p>
      <h3>Attendance Status:</h3>
      <p>{status}</p>
      {qrToken && (
        <div>
          <h4>Latest QR Token Detected</h4>
          <p>{qrToken}</p>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
