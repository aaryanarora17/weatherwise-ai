"use client";
import { useEffect, useState } from "react";
import {
  MapPin,
  Droplets,
  Wind,
  Thermometer,
  Sunrise,
  Sunset,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Search from "@/components/Search";
import Forecast from "@/components/Forecast";
import TemperatureChart from "@/components/TemperatureChart";
import Map from "@/components/Map";
import WeatherIcon from "@/components/WeatherIcon";
import { api, message, value, condition } from "@/lib/api";
import type { Place, Weather } from "@/types/weather";
const initial: Place = {
  id: null,
  name: "New Delhi",
  country: "India",
  latitude: 28.6139,
  longitude: 77.209,
};
export default function Dashboard() {
  const [place, setPlace] = useState<Place>(initial);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    setWeather(null);
    api<Weather>(
      `/api/weather?latitude=${place.latitude}&longitude=${place.longitude}`,
    )
      .then((w) => {
        if (active) setWeather(w);
      })
      .catch((e) => {
        if (active) setError(message(e));
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [place, retry]);
  const current = weather?.current;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR DAILY PERSPECTIVE</div>
          <h1>A clearer day starts here.</h1>
          <p>Know the weather. Make the most of your day.</p>
        </div>
        <span className="badge">
          <span className="status-dot" /> Open-Meteo weather
        </span>
      </div>
      <Search onSelect={setPlace} disabled={busy} />
      {busy && (
        <div className="card loading" role="status">
          Fetching current conditions and your five-day forecast…
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}{" "}
          <button onClick={() => setRetry((x) => x + 1)} className="secondary">
            Retry
          </button>
        </div>
      )}
      {weather && current && (
        <>
          <div className="dashboard-top">
            <section className="current-card">
              <div className="current-top">
                <span>
                  <MapPin size={17} />
                  {place.name}
                  {place.country ? ", " + place.country : ""}
                </span>
                <span className="current-label">CURRENT CONDITIONS</span>
              </div>
              <div className="current-main">
                <div>
                  <div className="temperature">
                    {value(current.temperature_2m, "°")}
                    <span>C</span>
                  </div>
                  <h2>{condition(current.weather_code)}</h2>
                  <p>
                    Feels like {value(current.apparent_temperature, "°C")} · H{" "}
                    {value(weather.daily.temperature_2m_max[0], "°")} / L{" "}
                    {value(weather.daily.temperature_2m_min[0], "°")}
                  </p>
                </div>
                <WeatherIcon code={current.weather_code} size={100} />
              </div>
              <div className="current-bottom">
                Updated {current.time.replace("T", " at ")} · {weather.timezone}
                <span>Model-based current weather</span>
              </div>
            </section>
            <div className="metrics">
              <div className="metric">
                <Droplets />
                <span>Humidity</span>
                <strong>{value(current.relative_humidity_2m, "%")}</strong>
                <small>Relative humidity</small>
              </div>
              <div className="metric">
                <Wind />
                <span>Wind speed</span>
                <strong>
                  {value(current.wind_speed_10m)} <small>km/h</small>
                </strong>
                <small>At 10 metres</small>
              </div>
              <div className="metric">
                <Sunrise />
                <span>Sunrise</span>
                <strong>
                  {weather.daily.sunrise[0]?.slice(11, 16) || "Unavailable"}
                </strong>
                <small>Local time</small>
              </div>
              <div className="metric">
                <Sunset />
                <span>Sunset</span>
                <strong>
                  {weather.daily.sunset[0]?.slice(11, 16) || "Unavailable"}
                </strong>
                <small>Local time</small>
              </div>
            </div>
          </div>
          <Forecast weather={weather} />
          <div className="two-col">
            <TemperatureChart weather={weather} />
            <Map place={place} />
          </div>
          <div className="planner-banner">
            <Thermometer size={28} />
            <div>
              <h2>A little foresight goes a long way.</h2>
              <p>
                Explore past weather or plan ahead with a saved weather
                itinerary.
              </p>
            </div>
            <Link className="button" href="/planner">
              Open Weather Planner <ArrowRight size={17} />
            </Link>
          </div>
        </>
      )}
    </>
  );
}
