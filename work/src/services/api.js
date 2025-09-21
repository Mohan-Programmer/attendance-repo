import axios from "axios";

const API_BASE = "http://localhost:8080/attendance";

// Helper: Convert arraybuffer to base64
const arrayBufferToBase64 = (buffer) => {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/png;base64,${window.btoa(binary)}`;
};

// 1️⃣ Teacher: Generate QR
export const fetchTeacherQr = async (classId, teacherId, teacherLat, teacherLon) => {
  try {
    const res = await axios.get(
      `${API_BASE}/class/${classId}/teacher/${teacherId}/qr`,
      {
        params: { teacherLat, teacherLon },
        responseType: "arraybuffer",
      }
    );
    return arrayBufferToBase64(res.data);
  } catch (err) {
    console.error("Failed to fetch teacher QR:", err);
    throw err;
  }
};

// 2️⃣ Student: Latest QR token
export const fetchLatestQr = async (classId) => {
  try {
    const res = await axios.get(`${API_BASE}/class/${classId}/latest-qr`);
    return res.data;
  } catch (err) {
    console.error("Failed to fetch latest QR token:", err);
    throw err;
  }
};

// 3️⃣ Student: Validate attendance
export const validateAttendanceToken = async (
  token,
  studentId,
  classId,
  deviceId,
  latitude,
  longitude,
  teacherLat,
  teacherLon
) => {
  try {
    const res = await axios.post(`${API_BASE}/validate`, null, {
      params: { token, studentId, classId, deviceId, latitude, longitude, teacherLat, teacherLon },
    });
    return res.data;
  } catch (err) {
    console.error("Failed to validate attendance:", err);
    throw err;
  }
};

// 4️⃣ Teacher: Fetch attendance report
export const fetchAttendanceReport = async (classId) => {
  try {
    const res = await axios.get(`${API_BASE}/class/${classId}/report`, {
      params: { date: new Date().toISOString().split("T")[0] },
    });
    return res.data;
  } catch (err) {
    console.error("Failed to fetch attendance report:", err);
    throw err;
  }
};

// 5️⃣ Teacher: Fetch alerts
export const fetchAlerts = async (classId) => {
  try {
    const res = await axios.get(`${API_BASE}/class/${classId}/alerts`);
    return res.data;
  } catch (err) {
    console.error("Failed to fetch alerts:", err);
    throw err;
  }
};

// 6️⃣ Teacher: Live count
export const fetchLiveCount = async (classId) => {
  try {
    const res = await axios.get(`${API_BASE}/class/${classId}/live-count`);
    return res.data;
  } catch (err) {
    console.error("Failed to fetch live count:", err);
    throw err;
  }
};
