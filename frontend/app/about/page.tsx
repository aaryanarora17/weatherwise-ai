import {
  CloudSun,
  Database,
  Sparkles,
  Code2,
  ArrowUpRight,
} from "lucide-react";
export default function About() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">BUILT WITH PURPOSE</div>
          <h1>Weather meets better decisions.</h1>
          <p>
            WeatherWise AI · PM Accelerator AI Engineer Intern technical
            assessment
          </p>
        </div>
      </div>
      <section className="card about-hero">
        <div className="brand-icon">
          <CloudSun size={36} />
        </div>
        <h2>Real weather. Thoughtful plans.</h2>
        <p>
          A full-stack weather application that brings current conditions,
          historical data, forecasts, and optional AI assistance into one clear
          workspace.
        </p>
        <div className="author">
          <span className="avatar">AA</span>
          <div>
            <strong>Aaryan Arora</strong>
            <p className="muted">Developer · Full-stack & AI engineering</p>
          </div>
        </div>
      </section>
      <div className="about-grid">
        {[
          {
            Icon: CloudSun,
            title: "Explore the weather",
            text: "Search cities, postal codes, or coordinates. Check current conditions, five-day forecasts, temperature charts, and an interactive map.",
          },
          {
            Icon: Database,
            title: "Keep your plans",
            text: "Create, read, update, and delete weather records backed by PostgreSQL. Export daily data as CSV or complete records as JSON.",
          },
          {
            Icon: Sparkles,
            title: "Ask better questions",
            text: "Optional Gemini recommendations use retrieved weather data for summaries, clothing, activities, and travel suggestions. No API key is needed for core weather features.",
          },
        ].map(({ Icon, title, text }) => (
          <section className="card" key={title}>
            <Icon className="blue" />
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <section className="card prose">
        <div className="eyebrow">ABOUT PM ACCELERATOR</div>
        <h2>Learning to build and lead better products</h2>
        <p>
          PM Accelerator provides product management and AI product management
          training, mentorship, and career coaching. Its official website
          describes programs for individuals and companies, including practical
          AI projects, interview preparation, and product leadership
          development. Dr. Nancy Li is presented as its head coach.
        </p>
        <p>
          This description is based on PM Accelerator’s official website,
          reviewed on December 9, 2026. WeatherWise AI is Aaryan Arora’s
          technical assessment submission, not an official PM Accelerator
          product.
        </p>
        <a
          href="https://www.pmaccelerator.io/"
          target="_blank"
          rel="noreferrer"
        >
          Visit PM Accelerator <ArrowUpRight size={15} />
        </a>
      </section>
      <section className="card prose">
        <h2>
          <Code2 size={21} /> Under the hood
        </h2>
        <p>
          Next.js, TypeScript and Tailwind CSS · FastAPI and Pydantic ·
          PostgreSQL and SQLAlchemy · Open-Meteo · Gemini · Leaflet and
          OpenStreetMap · Recharts · Lucide
        </p>
        <p>
          Open-Meteo provides model-based current conditions, forecasts, and
          historical reanalysis. Forecasts are estimates, and historical
          reanalysis is not a direct station observation. Missing values are
          shown as unavailable.
        </p>
        <a href="https://open-meteo.com/en/docs">Forecast documentation ↗</a> ·{" "}
        <a href="https://open-meteo.com/en/docs/historical-weather-api">
          Historical data documentation ↗
        </a>
      </section>
    </>
  );
}
