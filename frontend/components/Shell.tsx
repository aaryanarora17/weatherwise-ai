"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloudSun,
  LayoutDashboard,
  CalendarDays,
  History,
  Info,
  ArrowUpRight,
} from "lucide-react";
const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/planner", label: "Weather Planner", icon: CalendarDays },
  { href: "/history", label: "History", icon: History },
  { href: "/about", label: "About", icon: Info },
];
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <CloudSun size={26} />
          </span>
          <span>
            WeatherWise <b>AI</b>
            <small>YOUR EVERYDAY WEATHER COMPANION</small>
          </span>
        </Link>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={path === href ? "nav-link active" : "nav-link"}
            >
              <Icon size={19} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="data-note">
            <span className="status-dot" /> Powered by real weather data
            <p>
              Open-Meteo forecasts.
              <br />A clearer view of what’s ahead.
            </p>
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Explore the source <ArrowUpRight size={14} />
            </a>
          </div>
          <div className="profile">
            <span className="avatar">AA</span>
            <div>
              <strong>Aaryan Arora</strong>
              <small>AI Engineer · Assessment project</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span>Weather intelligence, made simple.</span>
          <span className="badge">PM Accelerator Assessment</span>
        </header>
        <main id="main">{children}</main>
        <footer>
          Built by Aaryan Arora{" "}
          <span>
            Weather data: <a href="https://open-meteo.com/">Open-Meteo</a> ·
            Maps: © OpenStreetMap contributors
          </span>
        </footer>
      </div>
    </>
  );
}
