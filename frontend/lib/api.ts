export const API = (
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:8000")
).replace(/\/$/, "");
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 65000);
  try {
    const response = await fetch(API + path, {
      ...init,
      signal: init?.signal || controller.signal,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const detail = body.detail;
      throw new Error(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((x: { msg: string }) => x.msg).join("; ")
            : detail?.message || "Request failed. Please retry.",
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof TypeError)
      throw new Error(
        "Cannot reach the weather server. Check that the backend is running.",
      );
    if (error instanceof Error && error.name === "AbortError")
      throw new Error("The request timed out. Please retry.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
export const message = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please retry.";
export const value = (n: number | null | undefined, suffix = "") =>
  n == null ? "Unavailable" : `${Math.round(n * 10) / 10}${suffix}`;
export const dayLabel = (day: string) =>
  new Date(day + "T12:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
export function condition(code: number | null | undefined) {
  if (code == null) return "Unavailable";
  if (code === 0) return "Clear sky";
  if (code <= 3) return ["", "Mainly clear", "Partly cloudy", "Overcast"][code];
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}
