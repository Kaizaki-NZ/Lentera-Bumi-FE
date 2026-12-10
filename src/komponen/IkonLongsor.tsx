import type { SVGProps } from "react";

/** Ikon gerakan tanah buatan sendiri, mengikuti gaya garis Lucide (stroke 2, ujung bulat). */
export function IkonLongsor({ size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 20h18" />
      <path d="M3 20 11 8l3 4" />
      <path d="M14 12l3 1 4 7" />
      <circle cx="15.5" cy="17" r="1" />
      <circle cx="12" cy="16" r=".5" />
    </svg>
  );
}
