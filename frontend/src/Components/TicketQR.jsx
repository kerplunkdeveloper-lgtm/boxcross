import React, { useEffect, useRef } from "react";
import QRCode from "qrcode";

// Draws a QR for `value` (the ticket code) on a white tile so scanners can read it
const TicketQR = ({ value, size = 220, className = "" }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!value || !ref.current) return;
    QRCode.toCanvas(ref.current, value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    }).catch(() => {});
  }, [value, size]);
  return <canvas ref={ref} aria-label={`QR code ${value}`} className={`rounded-xl bg-white ${className}`} />;
};

export default TicketQR;
