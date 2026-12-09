"use client";
import dynamic from "next/dynamic";
export default dynamic(() => import("./LocationMap"), {
  ssr: false,
  loading: () => <div className="card loading">Loading map…</div>,
});
