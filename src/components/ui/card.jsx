import React from "react";

export function Card({ className, children }) {
  return (
    <div
      className={
        "bg-white border border-black/10 rounded-xl shadow-sm " +
        (className || "")
      }
    >
      {children}
    </div>
  );
}

export function CardContent({ className, children }) {
  return <div className={"p-4 " + (className || "")}>{children}</div>;
}