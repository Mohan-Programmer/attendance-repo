// src/components/TeacherPortal.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const BASE_URL = "http://localhost:8080/attendance";

function TeacherPortal() {
  const [classId, setClassId] = useState("CSE101");
  const [teacherId, setTeacherId] = useState("T001");
  const [qrCodeData, setQrCodeData] = useState("");
  const [message, setMessage] = useState("");
  const [liveCount, setLiveCount] = useState(0);
  const [attendanceReport, setAttendanceReport] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [teacherLat, setTeacherLat] = useState(null);
  const [teacherLon, setTeacherLon] = useState(null);
  const [qrTimer, setQrTimer] = useState(30);

  // Function to generate and fetch QR code
  const generateQrCode = async () => {
    if (!teacherLat || !teacherLon) {
      setMessage("⏳ Waiting for teacher's location...");
      return;
    }
    try {
      const res = await axios.get(
        `${BASE_URL}/class/${classId}/teacher/${teacherId}/qr`,
        {
          params: { teacherLat, teacherLon },
          responseType: "arraybuffer",
        }
      );
      const base64 = btoa(
        new Uint8Array(res.data).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ""
        )
      );
      setQrCodeData(`data:image/png;base64,${base64}`);
      setQrTimer(30); // Reset timer
      setMessage("✅ QR Code generated successfully");
    } catch (err) {
      console.error("Error generating QR:", err);
      setMessage("❌ Failed to generate QR code");
    }
  };

  // Fetch dashboard
  const fetchDashboard = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const liveRes = await axios.get(`${BASE_URL}/class/${classId}/live-count`);
      const reportRes = await axios.get(`${BASE_URL}/class/${classId}/report`, {
        params: { date: today },
      });
      const alertsRes = await axios.get(`${BASE_URL}/class/${classId}/alerts`);
      setLiveCount(liveRes.data || 0);
      setAttendanceReport(reportRes.data || []);
      setAlerts(alertsRes.data || []);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch dashboard data");
    }
  };

  // Get teacher's live location
  const updateTeacherLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setTeacherLat(pos.coords.latitude);
          setTeacherLon(pos.coords.longitude);
        },
        (err) => console.error("GPS Error:", err)
      );
    }
  };

  // Timer
  useEffect(() => {
    if (qrTimer <= 0) return;
    const timer = setInterval(() => setQrTimer((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [qrTimer]);

  // Auto-refresh logic
  useEffect(() => {
    updateTeacherLocation(); // Get initial location
    const dashboardInterval = setInterval(fetchDashboard, 15000);
    const locationInterval = setInterval(updateTeacherLocation, 10000);
    return () => {
      clearInterval(dashboardInterval);
      clearInterval(locationInterval);
    };
  }, [classId, teacherId]);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div
        className="bg-white shadow-lg rounded-4 p-5 mx-auto"
        style={{ maxWidth: "900px", width: "100%" }}
      >
        <h2 className="text-center text-primary fw-bold mb-4">👨‍🏫 Teacher Portal</h2>

        {/* Inputs */}
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold">Class ID</label>
            <input
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="form-control"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">Teacher ID</label>
            <input
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="form-control"
            />
          </div>
        </div>

        {/* QR Code Section */}
        <div className="text-center mb-4">
          <button onClick={generateQrCode} className="btn btn-primary">
            Generate QR Code
          </button>
          {qrTimer > 0 && (
            <span className="ms-3 text-danger fw-bold">QR expires in: {qrTimer}s</span>
          )}
          {teacherLat && teacherLon && (
            <p className="mt-2 text-muted">
              📍 Teacher Location: {teacherLat.toFixed(6)}, {teacherLon.toFixed(6)}
            </p>
          )}
          {qrCodeData && (
            <div className="mt-3">
              <img src={qrCodeData} alt="QR Code" width={250} height={250} className="border p-2" />
            </div>
          )}
          {message && (
            <p
              className={`mt-2 fw-bold ${
                message.includes("❌") ? "text-danger" : "text-success"
              }`}
            >
              {message}
            </p>
          )}
        </div>

        {/* Live Attendance */}
        <h4 className="text-primary">📊 Live Attendance: {liveCount}</h4>

        {/* Attendance Report */}
        <h5 className="mt-3">Attendance Report</h5>
        {attendanceReport.length === 0 ? (
          <p>No students marked attendance yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-bordered text-center">
              <thead className="table-primary">
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Marked At</th>
                </tr>
              </thead>
              <tbody>
                {attendanceReport.map((rec) => (
                  <tr key={rec.id}>
                    <td>{rec.studentId}</td>
                    <td>{rec.studentName}</td>
                    <td>{rec.classId}</td>
                    <td>{new Date(rec.markedAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Alerts */}
        <h5 className="mt-3">⚠️ Alerts</h5>
        {alerts.length === 0 ? (
          <p>No alerts yet.</p>
        ) : (
          <ul className="list-group">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className={`list-group-item d-flex justify-content-between ${
                  alert.severity === "HIGH" ? "list-group-item-danger" : "list-group-item-warning"
                }`}
              >
                <span>
                  <strong>{alert.studentId}</strong>: {alert.message}
                </span>
                <small>{new Date(alert.createdAt).toLocaleTimeString()}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default TeacherPortal;