import React from "react";

const QrDisplay = ({ qrImage }) => {
  if (!qrImage) return <p>No QR available yet</p>;
  return (
    <div>
      <img src={qrImage} alt="Attendance QR" style={{ width: 250, height: 250 }} />
    </div>
  );
};

export default QrDisplay;
