//PargoPicker

import { useEffect, useState, useRef } from "react";

export default function PargoPicker({ address, onSelect }) {
  const [selectedPoint, setSelectedPoint] = useState(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    function handleMessage(event) {
      // 1. Block everything that isn't from Pargo
      if (!/^https:\/\/([a-z0-9-]+\.)*pargo\.co\.za$/.test(event.origin)) return;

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
        style={{ border: 0, borderRadius: 14 }}
        allow="geolocation"
        title="Pargo pickup point map"
      />
      {selectedPoint && (
        <p className="mc-label" style={{ marginTop: 12 }}>Your pickup point: {selectedPoint.name}, {selectedPoint.address}</p>
      )}
    </div>
  );
}