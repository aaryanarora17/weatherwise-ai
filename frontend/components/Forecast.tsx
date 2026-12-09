import type { Weather } from "@/types/weather";
import { condition, dayLabel, value } from "@/lib/api";
import WeatherIcon from "./WeatherIcon";
export default function Forecast({ weather }: { weather: Weather }) {
  return (
    <section className="card">
      <div className="section-heading">
        <h2>Daily outlook</h2>
        <span className="muted">{weather.daily.time.length} days · °C</span>
      </div>
      {weather.has_missing_data && (
        <p className="notice">
          Some provider values are unavailable. Gaps are preserved.
        </p>
      )}
      <div className="forecast-grid">
        {weather.daily.time.map((day, i) => (
          <article className="forecast-day" key={day}>
            <h3>{dayLabel(day)}</h3>
            <div className="weather-symbol">
              <WeatherIcon code={weather.daily.weather_code[i]} />
            </div>
            <p>{condition(weather.daily.weather_code[i])}</p>
            <strong>
              {value(weather.daily.temperature_2m_max[i], "°")}{" "}
              <span>{value(weather.daily.temperature_2m_min[i], "°")}</span>
            </strong>
            <small>
              {value(weather.daily.precipitation_sum[i], " mm")} precipitation
            </small>
          </article>
        ))}
      </div>
    </section>
  );
}
