import React from "react";

export default function BrandMark({ className = "" }) {
  return (
    <svg className={"brand-mark " + className} viewBox="0 0 116 100" aria-hidden="true" focusable="false">
      <path className="mark-left" d="M4 18 66 19 70 25 39 79 35 71 61 26 8 26Z" />
      <path className="mark-right" d="M79 24 84 32 60 78 109 76 114 84 55 86 51 80Z" />
      <path className="mark-slash" d="M83 6 39 94" />
    </svg>
  );
}
