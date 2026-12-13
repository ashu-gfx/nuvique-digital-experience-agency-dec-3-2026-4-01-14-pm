import { useEffect, useState } from 'react';
import { STUDIO_LOCATIONS } from '../data/agencyData';

function formatCityTime(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function StudioClock() {
  const [times, setTimes] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const loc of STUDIO_LOCATIONS) {
      initial[loc.city] = formatCityTime(loc.timezone);
    }
    return initial;
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      const updated: Record<string, string> = {};
      for (const loc of STUDIO_LOCATIONS) {
        updated[loc.city] = formatCityTime(loc.timezone);
      }
      setTimes(updated);
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {STUDIO_LOCATIONS.map((loc) => (
        <div key={loc.city} className="space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-sm font-medium text-[#F3F1EC]">
              {loc.city}
            </span>
            <span className="font-mono text-xs text-[#E09F3E] tabular-nums">
              {times[loc.city]}
            </span>
          </div>
          <p className="text-xs text-[#9C9A95]">{loc.address}</p>
        </div>
      ))}
    </div>
  );
}
