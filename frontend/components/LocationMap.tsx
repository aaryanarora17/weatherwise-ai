"use client";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Place } from "@/types/weather";
export default function LocationMap({ place }: { place: Place }) {
  return (
    <section className="card map-card">
      <div className="section-heading">
        <div>
          <h2>On the map</h2>
          <p className="muted">
            {place.name} · {place.latitude.toFixed(3)}°,{" "}
            {place.longitude.toFixed(3)}°
          </p>
        </div>
      </div>
      <MapContainer
        key={place.latitude + "," + place.longitude}
        center={[place.latitude, place.longitude]}
        zoom={10}
        scrollWheelZoom={false}
        className="map"
        aria-label={"Map of " + place.name}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker
          center={[place.latitude, place.longitude]}
          radius={10}
          pathOptions={{ color: "#2563eb", fillOpacity: 0.7 }}
        >
          <Popup>{place.name}</Popup>
        </CircleMarker>
      </MapContainer>
    </section>
  );
}
