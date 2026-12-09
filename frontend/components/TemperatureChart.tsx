"use client";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { Weather } from "@/types/weather";
export default function TemperatureChart({ weather }: { weather: Weather }) {
  const hourly = weather.hourly;
  const data = hourly
    ? hourly.time
        .slice(0, 24)
        .map((time, i) => ({
          label: time.slice(11, 16),
          temperature: hourly.temperature_2m[i],
        }))
    : weather.daily.time.map((day, i) => ({
        label: day.slice(5),
        maximum: weather.daily.temperature_2m_max[i],
        minimum: weather.daily.temperature_2m_min[i],
      }));
  return (
    <section className="card chart-card">
      <div className="section-heading">
        <div>
          <h2>Temperature trend</h2>
          <p className="muted">
            {hourly ? "Today, hour by hour" : "Daily highs and lows"} ·{" "}
            {weather.timezone} · °C
          </p>
        </div>
        <span className="chart-legend">
          ● {hourly ? "Temperature" : "High / Low"}
        </span>
      </div>
      <div
        className="chart"
        role="img"
        aria-label="Temperature chart in degrees Celsius; exact values are available in the table below"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 15, right: 10, left: -22, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e6edf4"
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={25}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="°"
            />
            <Tooltip />
            <Area
              type="monotone"
              dataKey={hourly ? "temperature" : "maximum"}
              stroke="#2563eb"
              fill="#e9f0ff"
              strokeWidth={2.5}
              isAnimationActive={false}
            />
            {!hourly && (
              <Area
                type="monotone"
                dataKey="minimum"
                stroke="#0891b2"
                fill="transparent"
                strokeWidth={2}
                isAnimationActive={false}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>View temperature data</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Time / date</th>
                <th>{hourly ? "Temperature °C" : "High °C"}</th>
                {!hourly && <th>Low °C</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <td>{row.label}</td>
                  <td>
                    {("temperature" in row ? row.temperature : row.maximum) ??
                      "Unavailable"}
                  </td>
                  {"minimum" in row && <td>{row.minimum ?? "Unavailable"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
