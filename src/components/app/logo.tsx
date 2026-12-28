import { cn } from "@/lib/utils";

/** The Mahali Pro storefront mark; matches public/favicon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      className={cn("size-9 shrink-0 rounded-[22%]", className)}
    >
      <rect width="512" height="512" fill="#0f4f4a" />
      <rect width="512" height="512" fill="#ffffff" fillOpacity="0.08" />
      <path d="M148 150h216l36 84H112z" fill="#ffffff" />
      <path
        d="M112 234a36 36 0 0 0 72 0zM184 234a36 36 0 0 0 72 0zM256 234a36 36 0 0 0 72 0zM328 234a36 36 0 0 0 72 0z"
        fill="#f2b23a"
      />
      <path d="M140 286h232v76a20 20 0 0 1-20 20H160a20 20 0 0 1-20-20z" fill="#ffffff" />
      <rect x="226" y="310" width="60" height="72" rx="10" fill="#0f4f4a" />
    </svg>
  );
}
