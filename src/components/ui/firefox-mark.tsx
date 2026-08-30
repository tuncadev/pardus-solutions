import { cn } from "@/lib/cn";

export function FirefoxMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <defs>
        <linearGradient id="firefox-flame" x1="7" y1="3" x2="23" y2="29">
          <stop stopColor="#ffbd4f" />
          <stop offset="0.48" stopColor="#ff7139" />
          <stop offset="1" stopColor="#d82162" />
        </linearGradient>
        <radialGradient id="firefox-orbit" cx="58%" cy="62%" r="65%">
          <stop stopColor="#2b55c7" />
          <stop offset="1" stopColor="#5e2750" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="17" r="11" fill="url(#firefox-orbit)" />
      <path
        d="M25.8 10.4c-.5-2.4-2.1-4.5-4.2-5.8.4 1.1.3 2.2-.2 3.2-2.2-1.5-5-2-7.6-1.2-2.4.7-4.5 2.4-5.8 4.6.9-.2 1.9-.1 2.7.3-1.7 1.3-2.8 3.4-2.8 5.7 0 4.4 3.7 8 8.2 8 4 0 7.3-2.8 8-6.5-.8 1.7-2.6 2.8-4.7 2.8-2.9 0-5.3-2.2-5.3-5 0-.5.1-1 .2-1.4 1.4 1.1 3.3 1.6 5.1 1.2 3.3-.6 5.9-2.8 6.4-5.9Z"
        fill="url(#firefox-flame)"
      />
    </svg>
  );
}
