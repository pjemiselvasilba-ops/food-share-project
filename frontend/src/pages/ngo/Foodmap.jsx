import React, { useEffect, useState, useRef } from "react";
import API from "../../api/axios";

// ── npm install leaflet  (no CDN needed)
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon broken by webpack/vite
import markerIcon2x   from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon     from "leaflet/dist/images/marker-icon.png";
import markerShadow   from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl:       markerIcon,
  shadowUrl:     markerShadow,
});

const FoodMap = () => {
  const [foods, setFoods]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [error, setError]       = useState("");
  const [geocoding, setGeocoding] = useState(false);
  const mapRef                  = useRef(null);
  const mapInstanceRef          = useRef(null);
  const markersRef              = useRef([]);

  useEffect(() => {
    // FIX: this was previously "/requests/available", which does not exist
    // on the backend. The correct route (per foodRoutes.js / foodController.js)
    // is GET /api/food/available.
    API.get("/food/available")
      .then((res) => setFoods(res.data.foods))
      .catch(() => setError("Failed to load food locations"))
      .finally(() => setLoading(false));
  }, []);

  // Geocode using OpenStreetMap Nominatim (free)
  // Nominatim frequently fails to resolve exact door/house numbers
  // (e.g. "2/14, Kamarajer street, Panruti") even though it CAN resolve
  // the street or area name. So we try the full address first, then
  // progressively drop the leading (most specific) segment and retry,
  // until we get at least an approximate match.
  const geocodeOnce = async (query) => {
    try {
      const encoded = encodeURIComponent(query);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encoded}&limit=1&countrycodes=in`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
      return null;
    } catch {
      return null;
    }
  };

  const geocode = async (locationStr) => {
    // Split on commas -> ["2/14", "Kamarajer street", "Panruti", ...]
    const parts = locationStr.split(",").map((p) => p.trim()).filter(Boolean);

    // Attempt 1: full address as typed
    let coords = await geocodeOnce(locationStr);
    if (coords) return { coords, approximate: false };

    // Attempt 2+: drop segments from the front one at a time
    // (drops door numbers / house numbers / building names first,
    // keeps street -> area -> city -> state)
    for (let i = 1; i < parts.length; i++) {
      const fallbackQuery = parts.slice(i).join(", ");
      // small pause so we don't hammer Nominatim while retrying
      await new Promise((r) => setTimeout(r, 300));
      coords = await geocodeOnce(fallbackQuery);
      if (coords) return { coords, approximate: true };
    }

    return null;
  };

  useEffect(() => {
    if (loading || !mapRef.current) return;

    // Destroy old map instance before creating new one
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Init map centered on India
    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    // OpenStreetMap tiles — free, no API key
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    const plotMarkers = async () => {
      setGeocoding(true);
      const bounds = [];
      const failedLocations = [];

      for (const food of foods) {
        const result = await geocode(food.location);
        if (!result) {
          failedLocations.push(food.foodName);
          continue;
        }
        const { coords, approximate } = result;

        bounds.push([coords.lat, coords.lng]);

        const hoursLeft = (new Date(food.expiryTime) - new Date()) / 3600000;
        const isUrgent  = hoursLeft < 6;

        // Custom colored pin
        const pinColor = isUrgent ? "#DC2626" : "#2D6A4F";
        const pinIcon  = L.divIcon({
          html: `
            <div style="
              position: relative;
              width: 36px; height: 44px;
            ">
              <div style="
                background: ${pinColor};
                width: 36px; height: 36px;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.35);
                display: flex; align-items: center; justify-content: center;
              ">
                <span style="transform: rotate(45deg); font-size: 16px; display:block; margin-top:2px;">
                  ${isUrgent ? "⏰" : "🍱"}
                </span>
              </div>
            </div>
          `,
          className:   "",
          iconSize:    [36, 44],
          iconAnchor:  [18, 44],
          popupAnchor: [0, -44],
        });

        const popupHtml = `
          <div style="font-family: Arial, sans-serif; min-width: 200px; padding: 4px;">
            <div style="font-weight: 800; font-size: 15px; color: #1A1A2E; margin-bottom: 10px;">
              🍱 ${food.foodName}
            </div>
            <div style="display: flex; flex-direction: column; gap: 5px; font-size: 13px; color: #4B5563;">
              <div>📦 <b>${food.quantity}</b></div>
              <div>📍 ${food.location}${approximate ? ' <span style="color:#F59E0B;font-weight:600;">(approx. location)</span>' : ""}</div>
              <div>👤 ${food.donorId?.name || "Unknown"}</div>
              <div style="color:${isUrgent ? "#DC2626" : "#2D6A4F"}; font-weight: 700;">
                ⏰ ${hoursLeft < 1 ? "< 1 hour left!" : `${Math.floor(hoursLeft)}h left`}
              </div>
            </div>
            <a href="/ngo/available-food"
               style="
                 display:block; margin-top:12px; text-align:center;
                 background:${pinColor}; color:white; padding:8px 0;
                 border-radius:8px; text-decoration:none;
                 font-weight:700; font-size:13px;
               ">
              Request Food →
            </a>
          </div>
        `;

        const marker = L.marker([coords.lat, coords.lng], { icon: pinIcon })
          .addTo(map)
          .bindPopup(popupHtml, { maxWidth: 260 });

        marker.on("click", () => setSelected(food));
        markersRef.current.push(marker);

        // Small delay between geocode calls to respect rate limit
        await new Promise((r) => setTimeout(r, 600));
      }

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
      }

      if (failedLocations.length > 0) {
        setError(
          `Could not place ${failedLocations.length} listing(s) on the map: ${failedLocations.join(", ")}. Try a more specific area/city name for these.`
        );
      } else {
        setError("");
      }

      setGeocoding(false);
    };

    if (foods.length > 0) {
      plotMarkers();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [foods, loading]);

  const timeLeft = (expiry) => {
    const h = Math.floor((new Date(expiry) - new Date()) / 3600000);
    if (h < 0)  return { label: "Expired",             urgent: true  };
    if (h < 6)  return { label: `${h}h left`,          urgent: true  };
    if (h < 24) return { label: `${h}h left`,          urgent: false };
    return       { label: `${Math.floor(h/24)}d left`, urgent: false };
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "36px auto", padding: "0 20px" }}>

      {/* Header */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "30px", color: "#1A1A2E", margin: 0 }}>🗺️ Food Map</h2>
        <p style={{ color: "#6B7280", marginTop: "4px", fontSize: "14px" }}>
          Live map of all available food donations — click a pin to view details
        </p>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "14px", flexWrap: "wrap", alignItems: "center" }}>
        {[
          { color: "#2D6A4F", label: "🍱 Available food" },
          { color: "#DC2626", label: "⏰ Expiring in < 6 hours" },
        ].map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: l.color }} />
            <span style={{ fontSize: "13px", color: "#4B5563" }}>{l.label}</span>
          </div>
        ))}

        {geocoding && (
          <span style={{
            fontSize: "12px", color: "#F59E0B", fontWeight: 600,
            background: "#FEF3C7", padding: "4px 12px", borderRadius: "20px",
          }}>
            ⏳ Locating food on map...
          </span>
        )}

        <span style={{ fontSize: "13px", color: "#9CA3AF", marginLeft: "auto" }}>
          {foods.length} location{foods.length !== 1 ? "s" : ""} loaded
        </span>
      </div>

      {error && (
        <div style={{
          background: "#FEE2E2", color: "#991B1B", padding: "12px 16px",
          borderRadius: "10px", marginBottom: "16px", fontSize: "14px",
        }}>❌ {error}</div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 290px", gap: "20px" }}>

        {/* Map */}
        <div style={{
          borderRadius: "16px", overflow: "hidden",
          boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
          height: "520px", position: "relative",
        }}>
          {(loading) && (
            <div style={{
              position: "absolute", inset: 0, background: "white",
              display: "flex", alignItems: "center", justifyContent: "center",
              zIndex: 10, flexDirection: "column", gap: "12px",
            }}>
              <div style={{ fontSize: "36px" }}>🗺️</div>
              <p style={{ color: "#6B7280", fontSize: "14px" }}>Loading map...</p>
            </div>
          )}
          <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* Side list */}
        <div style={{
          background: "white", borderRadius: "16px", padding: "16px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
          height: "520px", overflowY: "auto",
        }}>
          <h3 style={{ fontSize: "14px", color: "#1A1A2E", margin: "0 0 12px", fontWeight: 700 }}>
            Available Listings
          </h3>

          {foods.length === 0 && !loading ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#9CA3AF" }}>
              <div style={{ fontSize: "36px" }}>🔍</div>
              <p style={{ marginTop: "10px", fontSize: "13px" }}>No food available</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {foods.map((food) => {
                const tl       = timeLeft(food.expiryTime);
                const isActive = selected?._id === food._id;
                return (
                  <div
                    key={food._id}
                    onClick={() => setSelected(food)}
                    style={{
                      padding: "10px 12px", borderRadius: "10px", cursor: "pointer",
                      border:  `2px solid ${isActive ? "#2D6A4F" : "transparent"}`,
                      background: isActive ? "#D8F3DC" : "#F9FAFB",
                      transition: "all 0.15s",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "3px" }}>
                      <span style={{ fontWeight: 700, fontSize: "13px", color: "#1A1A2E" }}>
                        {food.foodName}
                      </span>
                      <span style={{
                        fontSize: "10px", fontWeight: 700, padding: "2px 7px",
                        borderRadius: "10px", whiteSpace: "nowrap",
                        background: tl.urgent ? "#FEE2E2" : "#D8F3DC",
                        color:      tl.urgent ? "#991B1B" : "#1B4332",
                      }}>{tl.label}</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>
                      📦 {food.quantity}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>
                      📍 {food.location.length > 28 ? food.location.substring(0, 28) + "..." : food.location}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Tip */}
      <div style={{
        marginTop: "16px", padding: "12px 16px",
        background: "#F0FDF4", borderRadius: "10px", border: "1px solid #BBF7D0",
      }}>
        <p style={{ margin: 0, fontSize: "13px", color: "#15803D" }}>
          💡 <strong>Tip:</strong> Enter specific location names when adding food — e.g.{" "}
          <strong>"Anna Nagar, Chennai"</strong> or <strong>"Madurai, Tamil Nadu"</strong> — so they appear correctly on the map.
        </p>
      </div>
    </div>
  );
};

export default FoodMap;