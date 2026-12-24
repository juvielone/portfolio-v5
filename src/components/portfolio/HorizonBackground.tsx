"use client";

import { useEffect, useRef } from "react";
import "./HorizonBackground.css";

// 0 at night, rising to 1 at midday Sydney time.
function sydneySun() {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = get("hour") + get("minute") / 60;
  return Math.max(0, Math.sin((Math.PI * (hour - 6)) / 12));
}

export default function HorizonBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => ref.current?.style.setProperty("--sun", sydneySun().toFixed(3));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div ref={ref} className="horizon-bg">
      <div className="horizon-line" />
    </div>
  );
}
