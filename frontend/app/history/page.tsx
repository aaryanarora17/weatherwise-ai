"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Pencil, Trash2, FolderOpen, Eye } from "lucide-react";
import Planner from "@/components/Planner";
import Forecast from "@/components/Forecast";
import { API, api, message } from "@/lib/api";
import type { SavedRecord } from "@/types/weather";
export default function History() {
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<SavedRecord | null>(null);
  const [view, setView] = useState<SavedRecord | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [working, setWorking] = useState(false);
  async function load() {
    setBusy(true);
    setError("");
    try {
      setRecords(await api<SavedRecord[]>("/api/records/"));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function remove(id: number) {
    setWorking(true);
    setError("");
    try {
      await api("/api/records/" + id, { method: "DELETE" });
      setDeleting(null);
      if (view?.id === id) setView(null);
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setWorking(false);
    }
  }
  async function show(id: number) {
    setError("");
    try {
      setView(await api<SavedRecord>("/api/records/" + id));
    } catch (e) {
      setError(message(e));
    }
  }
  async function download(format: string) {
    setError("");
    setWorking(true);
    try {
      const r = await fetch(API + "/api/records/export?format=" + format);
      if (!r.ok)
        throw new Error(
          "Export failed. Check the database connection and retry.",
        );
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "weatherwise-records." + format;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError(message(e));
    } finally {
      setWorking(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR WEATHER LIBRARY</div>
          <h1>Saved plans</h1>
          <p>Your places and weather, ready to revisit.</p>
        </div>
        <div className="actions">
          <button
            className="secondary"
            disabled={working || !records.length}
            onClick={() => download("csv")}
          >
            <Download size={17} /> CSV
          </button>
          <button
            className="secondary"
            disabled={working || !records.length}
            onClick={() => download("json")}
          >
            <Download size={17} /> JSON
          </button>
        </div>
      </div>
      {error && (
        <div role="alert" className="error">
          {error}{" "}
          <button className="secondary" onClick={load}>
            Retry
          </button>
        </div>
      )}
      {edit ? (
        <Planner
          key={edit.id}
          record={edit}
          onCancel={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            setView(null);
            void load();
          }}
        />
      ) : busy ? (
        <div role="status" className="card loading">
          Loading saved plans…
        </div>
      ) : records.length === 0 && !error ? (
        <div className="card empty">
          <FolderOpen size={42} />
          <h2>Your next plan belongs here.</h2>
          <p>Save a weather plan to revisit it or export the data.</p>
          <Link href="/planner" className="button">
            Create your first plan
          </Link>
        </div>
      ) : (
        <section className="card">
          <div className="section-heading">
            <h2>Weather records</h2>
            <span className="badge">{records.length} saved</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Date range</th>
                  <th>Last updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.location}</strong>
                      <small>{r.country || "GPS coordinates"}</small>
                    </td>
                    <td>
                      {r.start_date}
                      <span className="muted"> → </span>
                      {r.end_date}
                    </td>
                    <td>{new Date(r.updated_at).toLocaleString()}</td>
                    <td>
                      <div className="actions">
                        <button
                          className="icon-button"
                          aria-label={"View " + r.location}
                          onClick={() => show(r.id)}
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={"Edit " + r.location}
                          onClick={() => {
                            setEdit(r);
                            setView(null);
                          }}
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          className="icon-button danger"
                          aria-label={"Delete " + r.location}
                          onClick={() => setDeleting(r.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      {deleting === r.id && (
                        <div className="delete-confirm" role="alert">
                          <p>Permanently delete this plan?</p>
                          <button
                            disabled={working}
                            onClick={() => remove(r.id)}
                          >
                            Delete plan
                          </button>{" "}
                          <button
                            disabled={working}
                            className="secondary"
                            onClick={() => setDeleting(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {view && !edit && (
        <section>
          <div className="result-heading">
            <div>
              <h2>{view.location}</h2>
              <p className="muted">
                Saved snapshot · {view.weather_data.timezone}
              </p>
            </div>
            <button className="secondary" onClick={() => setView(null)}>
              Close details
            </button>
          </div>
          <Forecast weather={view.weather_data} />
        </section>
      )}
    </>
  );
}
