//PargoPicker

import { useEffect, useState, useRef } from "react";

export default function PargoPicker({ address, onSelect }) {
  const [selectedPoint, setSelectedPoint] = useState(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    function handleMessage(event) {
      // 1. Block everything that isn't from Pargo
      if (!event.origin.includes("pargo.co.za")) return;

      // 2. Now log the actual Pargo data
      console.log("Pargo Message received:", event.origin, event.data); 

      if (!event.data || !event.data.pargoPointCode) return;

      const point = {
        code: event.data.pargoPointCode,
        name: event.data.storeName,
        address: event.data.addressSms,
        city: event.data.city,
        province: event.data.province,
        postalCode: event.data.postalcode,
        lat: event.data.latitude,
        lng: event.data.longitude,
      };
      setSelectedPoint(point);
      onSelect(point);
    }

    window.addEventListener("message", handleMessage, false);
    return () => window.removeEventListener("message", handleMessage, false);
  }, [onSelect]);

  const mapToken = import.meta.env.VITE_PARGO_MAP_TOKEN;
  const mapUrl = `https://map.pargo.co.za/?token=${mapToken}&address=${encodeURIComponent(address || "")}`;

  return (
    <div>
      <iframe
        ref={iframeRef}
        src={mapUrl}
        width="100%"
        height="450"
        style={{ border: "1px solid #d6cfc7", borderRadius: 8 }}
        allow="geolocation"
        title="Pargo pickup point map"
      />
      {selectedPoint && (
        <div style={{ marginTop: 12, padding: 12, background: "#f2ede7", borderRadius: 8, fontSize: 13 }}>
          Selected: <strong>{selectedPoint.name}</strong> — {selectedPoint.address}
        </div>
      )}
    </div>
  );
}