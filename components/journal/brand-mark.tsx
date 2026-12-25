import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-[#154B51]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5">
        <path
          d="M12 2.8 16.6 7v10.4l-4.6 3.8-4.6-3.8V7z"
          fill="#D9A441"
          stroke="#D9A441"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11" r="1.7" fill="#0E3A3F" />
        <path
          d="M12 12.7V17"
          stroke="#0E3A3F"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
