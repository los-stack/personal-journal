import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormMessageProps {
  type?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}

export function FormMessage({
  type = "error",
  children,
  className,
}: FormMessageProps) {
  const Icon =
    type === "success" ? CheckCircle2 : type === "info" ? Info : AlertCircle;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={cn(
        "flex items-start gap-2.5 rounded-[12px] border px-3.5 py-3 text-[13.5px] leading-relaxed",
        type === "error" &&
          "border-destructive/30 bg-destructive/10 text-destructive",
        type === "success" && "border-success/30 bg-success/10 text-success",
        type === "info" && "border-border bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
