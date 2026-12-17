import { Loader2 } from "lucide-react";

interface LoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export function Loader({ message = "Processing...", size = "md" }: LoaderProps) {
  const sizeClasses = {
    sm: { icon: "w-4 h-4", text: "text-xs" },
    md: { icon: "w-6 h-6", text: "text-sm" },
    lg: { icon: "w-8 h-8", text: "text-sm" },
  };

  const classes = sizeClasses[size];

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-4">
      <Loader2 className={`${classes.icon} text-primary animate-spin`} />
      {message && (
        <p className={`${classes.text} text-muted-foreground font-medium tracking-tight`}>
          {message}
        </p>
      )}
    </div>
  );
}
