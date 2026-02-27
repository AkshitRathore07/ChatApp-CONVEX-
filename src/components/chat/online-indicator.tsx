"use client";

interface OnlineIndicatorProps {
  isOnline: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function OnlineIndicator({
  isOnline,
  size = "sm",
  className = "",
}: OnlineIndicatorProps) {
  const sizeClasses = {
    sm: "h-2.5 w-2.5",
    md: "h-3 w-3",
    lg: "h-3.5 w-3.5",
  };

  return (
    <span
      className={`inline-block rounded-full border-2 border-white ${
        isOnline ? "bg-green-500" : "bg-gray-300"
      } ${sizeClasses[size]} ${className}`}
      title={isOnline ? "Online" : "Offline"}
    />
  );
}
