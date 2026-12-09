import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CircleHelp,
} from "lucide-react";
export default function WeatherIcon({
  code,
  size = 30,
}: {
  code: number | null | undefined;
  size?: number;
}) {
  const Icon =
    code == null
      ? CircleHelp
      : code === 0
        ? Sun
        : code < 3
          ? CloudSun
          : code === 3
            ? Cloud
            : code <= 48
              ? CloudFog
              : code <= 57
                ? CloudDrizzle
                : code <= 67
                  ? CloudRain
                  : code <= 77
                    ? CloudSnow
                    : code <= 82
                      ? CloudRain
                      : code <= 86
                        ? CloudSnow
                        : CloudLightning;
  return <Icon size={size} aria-hidden="true" strokeWidth={1.6} />;
}
