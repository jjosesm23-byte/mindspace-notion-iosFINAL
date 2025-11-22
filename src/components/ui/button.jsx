import React from "react";
import clsx from "clsx";

export function Button({
  className,
  children,
  variant = "primary",
  size = "md",
  ...props
}) {
  const base =
    "rounded-lg font-medium active:scale-95 transition disabled:opacity-60 disabled:active:scale-100";

  const variants = {
    primary: "bg-black text-white hover:bg-black/90",
    secondary: "bg-[#EFEDE7] text-black hover:bg-[#E6E3DB]",
  };

  const sizes = {
    md: "px-3 py-2 text-sm",
    sm: "px-2 py-1 text-xs",
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}