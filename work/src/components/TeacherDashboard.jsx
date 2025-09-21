// src/components/TeacherPortal.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css"; // ✅ Import Bootstrap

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

  // Fetch latest QR
  const fetchLatestQr = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/class/${classId}/latest-qr`);
      const tokenData = res.data;
      if (tokenData) {
        setTeacherLat(tokenData.teacherLat);
        setTeacherLon(tokenData.teacherLon);
        setQrCodeData(
          `${BASE_URL}/class/${classId}/teacher/${teacherId}/qr?teacherLat=${tokenData.teacherLat}&teacherLon=${tokenData.teacherLon}`
        );
        setQrTimer(30);
        setMessage("✅ QR Code generated successfully");
      } else {
        setMessage("⏳ No active QR token yet");
        setQrCodeData("");
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch QR token");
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

  // Timer
  useEffect(() => {
    if (qrTimer <= 0) return;
    const timer = setInterval(() => setQrTimer((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [qrTimer]);

  // Auto refresh QR & dashboard
  useEffect(() => {
    fetchLatestQr();
    fetchDashboard();
    const interval = setInterval(() => {
      fetchLatestQr();
      fetchDashboard();
    }, 15000);
    return () => clearInterval(interval);
  }, [classId, teacherId]);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="container bg-white shadow-lg rounded-4 p-5" style={{ maxWidth: "900px" }}>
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
          <button onClick={fetchLatestQr} className="btn btn-primary">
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
