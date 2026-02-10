"use client";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
}

export function Card({ children, className = "", animate = true }: CardProps) {
  return (
    <div
      className={`bg-card rounded-[20px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${
        animate ? "animate-fade-in" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
