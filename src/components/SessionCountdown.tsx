"use client";
import { useEffect, useState } from "react";

interface Props {
  scheduledAt: string;
  onZero?: () => void;
}

export default function SessionCountdown({ scheduledAt, onZero }: Props) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isZero, setIsZero] = useState(false);

  useEffect(() => {
    const target = new Date(scheduledAt).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setIsZero(true);
        setTimeLeft("Class is starting...");
        clearInterval(interval);
        if (onZero) onZero();
      } else {
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`Class starts in ${h}h ${m}m ${s}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledAt, onZero]);

  return (
    <div className={`text-lg font-medium ${isZero ? 'text-green-600 animate-pulse' : 'text-blue-600'}`}>
      {timeLeft}
    </div>
  );
}
