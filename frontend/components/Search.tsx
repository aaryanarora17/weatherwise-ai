"use client";
import { useState } from "react";
import { Search as SearchIcon, LocateFixed, MapPin } from "lucide-react";
import { api, message } from "@/lib/api";
import type { Place } from "@/types/weather";
export default function Search({
  onSelect,
  disabled = false,
}: {
  onSelect: (place: Place) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  async function search(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setPlaces([]);
    setSearched(false);
    try {
      setPlaces(
        await api<Place[]>(
          "/api/locations?q=" + encodeURIComponent(query.trim()),
        ),
      );
      setSearched(true);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  function locate() {
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false);
        setPlaces([]);
        setSearched(false);
        onSelect({
          id: null,
          name: "Current location",
          country: null,
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      },
      (e) => {
        setBusy(false);
        setError(
          e.code === 1
            ? "Location permission was denied. Search for a city instead."
            : "Unable to detect your location. Try searching manually.",
        );
      },
      { timeout: 12000, maximumAge: 300000 },
    );
  }
  return (
    <div className="search-section">
      <form className="search-form" onSubmit={search}>
        <div className="search-input">
          <SearchIcon size={20} />
          <input
            aria-label="City, postal code or coordinates"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPlaces([]);
              setSearched(false);
            }}
            placeholder="Search city, postal code or latitude, longitude"
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <button disabled={busy || disabled} type="submit">
          {busy ? "Searching…" : "Search"}
        </button>
        <button
          type="button"
          className="secondary locate"
          onClick={locate}
          disabled={busy || disabled}
        >
          <LocateFixed size={18} />
          <span>Use my location</span>
        </button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {searched && places.length === 0 && (
        <p role="status" className="muted">
          No locations found. Try a nearby city or GPS coordinates.
        </p>
      )}
      {places.length > 0 && (
        <div className="suggestions" aria-label="Location suggestions">
          {places.map((p, i) => (
            <button
              className="suggestion"
              key={p.id ?? i}
              onClick={() => {
                onSelect(p);
                setPlaces([]);
                setSearched(false);
                setQuery(p.name);
              }}
            >
              <MapPin size={17} />
              <span>
                <strong>{p.name}</strong>
                <small>
                  {[p.admin1, p.country].filter(Boolean).join(", ")} ·{" "}
                  {p.latitude.toFixed(2)}, {p.longitude.toFixed(2)}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
