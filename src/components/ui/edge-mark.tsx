import { useId } from "react";
import { cn } from "@/lib/cn";

export function EdgeMark({ className }: { className?: string }) {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="8" y1="7" x2="39" y2="41">
          <stop stopColor="#0bd4c5" />
          <stop offset="0.48" stopColor="#0b88e5" />
          <stop offset="1" stopColor="#0755c7" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M42.5 26.3c0 9.6-7.4 16.7-17.4 16.7-10.5 0-19.1-7.4-19.1-18.5 0-9.6 7.6-18 18.8-18 8.5 0 15 5.1 17 11.7-4.1-3.8-9.1-5.5-14-4.6-5.9 1-10.3 5.8-10.3 11.8 0 5.9 4.6 10.2 10.6 10.2 5.4 0 9.4-3.4 10.5-7.7-3 2.3-7.2 3.2-10.8 1.5-3.8-1.7-5.3-5.7-3.6-8.8 2.1-3.9 7.4-5 11.7-2.8 4.1 2.1 6.6 4.9 6.6 8.5Z"
      />
      <path
        fill="#0fc6b7"
        d="M6.2 26.7C4.5 17.5 11.4 6.2 24.3 6.2c6.2 0 11.3 2.7 14.7 7-7.8-3.4-16.3-.4-19.7 6.2-2.7 5.2-.5 10.4 3.4 12.8-7.4.4-13.3-1.5-16.5-5.5Z"
        opacity="0.8"
      />
    </svg>
  );
}
