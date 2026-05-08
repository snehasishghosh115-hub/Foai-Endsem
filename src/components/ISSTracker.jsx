import React from "react"
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { RefreshCw, Play, Pause, Navigation } from "lucide-react"

// Fix for default marker icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
})

const issIcon = new L.Icon({
  iconUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
})

function ChangeView({ center }) {
  const map = useMap()
  map.setView(center, map.getZoom())
  return null
}

const ISSTracker = ({ data, loading, autoRefresh, setAutoRefresh, refresh }) => {
  return (
    <div className="card animate-fade-in">
      <div className="card-title">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Navigation size={24} />
          ISS Live Tracking
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="theme-toggle" onClick={refresh} disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Now
          </button>
          <button className="theme-toggle" onClick={() => setAutoRefresh(!autoRefresh)}>
            {autoRefresh ? <Pause size={16} /> : <Play size={16} />}
            Auto-Refresh: {autoRefresh ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-box">
          <div className="metric-label">Latitude / Longitude</div>
          <div className="metric-value">
            {data.latitude.toFixed(3)}, {data.longitude.toFixed(3)}
          </div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Speed</div>
          <div className="metric-value">{data.speed.toFixed(2)} km/h</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Nearest Place</div>
          <div className="metric-value" style={{ fontSize: "0.9rem" }}>{data.place}</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Tracked Positions</div>
          <div className="metric-value">{data.trackedPositions}</div>
        </div>
      </div>

      <div className="map-container">
        <MapContainer
          center={[data.latitude, data.longitude]}
          zoom={3}
          style={{ height: "100%", width: "100%" }}
        >
          <ChangeView center={[data.latitude, data.longitude]} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <Marker position={[data.latitude, data.longitude]} icon={issIcon}>
            <Popup>
              ISS is here!<br />
              Lat: {data.latitude.toFixed(2)}, Lon: {data.longitude.toFixed(2)}
            </Popup>
          </Marker>
          <Polyline positions={data.history} color="#e63946" weight={3} opacity={0.6} />
        </MapContainer>
      </div>
    </div>
  )
}

export default ISSTracker
