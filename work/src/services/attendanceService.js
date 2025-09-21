// src/services/attendanceService.js
import axios from "axios";

const API_BASE = "http://10.138.248.25:8080/attendance";

// Update if your backend URL/port is different

// 1️⃣ Fetch teacher QR code (returns base64 image)
export const fetchTeacherQr = async (classId, teacherId, teacherLat, teacherLon) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/class/${classId}/teacher/${teacherId}/qr`,
      {
        params: { teacherLat, teacherLon },
        responseType: "arraybuffer", // Important to get binary data
      }
    );
    // Convert to base64
    const base64 = btoa(
      new Uint8Array(response.data).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        ""
      )
    );
    return `data:image/png;base64,${base64}`;
  } catch (err) {
    console.error("Error fetching QR:", err);
    throw err;
  }
};

// 2️⃣ Fetch teacher dashboard
export const fetchTeacherDashboard = async (classId) => {
  try {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const response = await axios.get(`${BASE_URL}/class/${classId}/dashboard`, {
      params: { date: today },
    });
    return response.data; // { liveCount, attendanceReport, alerts }
  } catch (err) {
    console.error("Error fetching dashboard:", err);
    throw err;
  }
};
