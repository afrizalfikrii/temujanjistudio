import { useEffect, useState } from "react";

export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateCountdown(targetTimestamp: number): CountdownTime {
  const distance = Math.max(0, targetTimestamp - Date.now());
  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1_000) % 60),
  };
}

/**
 * Menghitung mundur waktu menuju tanggal acara pernikahan (update setiap 1 detik).
 */
export function useCountdown(targetDateIso: string): CountdownTime {
  const targetTimestamp = new Date(targetDateIso).getTime();
  const [time, setTime] = useState<CountdownTime>(() =>
    calculateCountdown(targetTimestamp),
  );

  useEffect(() => {
    setTime(calculateCountdown(targetTimestamp));
    const timer = window.setInterval(() => {
      setTime(calculateCountdown(targetTimestamp));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetTimestamp]);

  return time;
}
