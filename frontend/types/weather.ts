export type Place = {
  id: number | null;
  name: string;
  country: string | null;
  admin1?: string | null;
  latitude: number;
  longitude: number;
};
export type Daily = {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  precipitation_sum: (number | null)[];
  weather_code: (number | null)[];
  sunrise: (string | null)[];
  sunset: (string | null)[];
  wind_speed_10m_max: (number | null)[];
};
export type Weather = {
  daily: Daily;
  timezone: string;
  daily_units: Record<string, string>;
  retrieved_at?: string;
  has_missing_data?: boolean;
  current?: {
    time: string;
    temperature_2m: number | null;
    relative_humidity_2m: number | null;
    apparent_temperature: number | null;
    weather_code: number | null;
    wind_speed_10m: number | null;
  };
  hourly?: { time: string[]; temperature_2m: (number | null)[] };
};
export type PlanRequest = {
  location: string;
  location_id?: number | null;
  start_date: string;
  end_date: string;
};
export type SavedRecord = {
  id: number;
  location: string;
  country: string | null;
  latitude: number;
  longitude: number;
  start_date: string;
  end_date: string;
  request_data: PlanRequest;
  weather_data: Weather;
  created_at: string;
  updated_at: string;
};
