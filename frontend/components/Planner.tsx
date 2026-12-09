"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Save, CheckCircle2 } from "lucide-react";
import Search from "./Search";
import Forecast from "./Forecast";
import TemperatureChart from "./TemperatureChart";
import Map from "./Map";
import AIAdvice from "./AIAdvice";
import { api, message } from "@/lib/api";
import type { Place, Weather, PlanRequest, SavedRecord } from "@/types/weather";
const today = () => new Date().toISOString().slice(0, 10);
export default function Planner({
  record,
  onSaved,
  onCancel,
}: {
  record?: SavedRecord;
  onSaved?: () => void;
  onCancel?: () => void;
}) {
  const [place, setPlace] = useState<Place | null>(
    record
      ? {
          id: record.request_data.location_id ?? null,
          name: record.location,
          country: record.country,
          latitude: record.latitude,
          longitude: record.longitude,
        }
      : null,
  );
  const [start, setStart] = useState(record?.start_date || today());
  const [end, setEnd] = useState(record?.end_date || today());
  const [limits, setLimits] = useState<{
    min_date: string;
    max_date: string;
    max_range_days: number;
  } | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [request, setRequest] = useState<PlanRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    api<{ min_date: string; max_date: string; max_range_days: number }>(
      "/api/limits",
    )
      .then(setLimits)
      .catch((e) => setError(message(e)));
  }, []);
  function reset() {
    setWeather(null);
    setRequest(null);
    setSaved(false);
    setError("");
  }
  async function preview(e: React.FormEvent) {
    e.preventDefault();
    if (!place) return;
    setBusy(true);
    setError("");
    setWeather(null);
    setSaved(false);
    const req: PlanRequest = {
      location: `${place.latitude}, ${place.longitude}`,
      start_date: start,
      end_date: end,
    };
    try {
      const result = await api<{ weather_data: Weather }>("/api/planner", {
        method: "POST",
        body: JSON.stringify(req),
      });
      setWeather(result.weather_data);
      setRequest(req);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!request || !place) return;
    setSaving(true);
    setError("");
    try {
      // Preserve provider-selected city names by resolving their stable geocoding ID.
      const payload = place.id
        ? { ...request, location: place.name, location_id: place.id }
        : request;
      await api(record ? "/api/records/" + record.id : "/api/records/", {
        method: record ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setSaved(true);
      onSaved?.();
    } catch (e) {
      setError(message(e));
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <section className="card">
        <div className="section-heading">
          <div>
            <h2>{record ? "Edit saved plan" : "Where are you headed?"}</h2>
            <p className="muted">
              Find a place, choose your dates, and see what the weather has in
              store.
            </p>
          </div>
          <CalendarDays className="blue" />
        </div>
        <Search
          disabled={busy || saving}
          onSelect={(p) => {
            setPlace(p);
            reset();
          }}
        />
        {place && (
          <p className="selected-location">
            Selected: <strong>{place.name}</strong> {place.country} ·{" "}
            {place.latitude.toFixed(3)}, {place.longitude.toFixed(3)}
          </p>
        )}
        <form onSubmit={preview} className="date-form">
          <label>
            Start date
            <input
              type="date"
              required
              value={start}
              min={limits?.min_date}
              max={limits?.max_date}
              disabled={busy || saving}
              onChange={(e) => {
                setStart(e.target.value);
                reset();
              }}
            />
          </label>
          <label>
            End date
            <input
              type="date"
              required
              value={end}
              min={start}
              max={limits?.max_date}
              disabled={busy || saving}
              onChange={(e) => {
                setEnd(e.target.value);
                reset();
              }}
            />
          </label>
          <button disabled={!place || busy || saving}>
            {busy ? "Fetching weather…" : "Explore weather"}
          </button>
          {onCancel && (
            <button type="button" className="secondary" onClick={onCancel}>
              Cancel edit
            </button>
          )}
        </form>
        <p className="muted small">
          Historical data from 1940 · Forecasts through{" "}
          {limits?.max_date || "15 days ahead"} · Maximum 31 days per plan.
          Dates use the location’s timezone; availability boundary uses UTC.
        </p>
      </section>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {busy && (
        <div className="card loading" role="status">
          Checking weather for your selected dates…
        </div>
      )}
      {weather && place && request && (
        <>
          <div className="result-heading">
            <div>
              <div className="eyebrow">YOUR WEATHER PLAN</div>
              <h2>{place.name}</h2>
              <p className="muted">
                {start} — {end} · {weather.timezone}
              </p>
            </div>
            <button onClick={save} disabled={saving || saved}>
              {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}{" "}
              {saving
                ? "Saving…"
                : saved
                  ? "Saved"
                  : record
                    ? "Update saved plan"
                    : "Save to history"}
            </button>
          </div>
          {saved && (
            <p className="notice" role="status">
              Your plan is saved. <Link href="/history">View history →</Link>
            </p>
          )}
          <Forecast weather={weather} />
          <div className="two-col">
            <TemperatureChart weather={weather} />
            <Map place={place} />
          </div>
          <AIAdvice key={JSON.stringify(request)} request={request} />
        </>
      )}
    </>
  );
}
