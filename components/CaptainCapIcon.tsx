export default function CaptainCapIcon({
  className = "w-3.5 h-3.5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Cap dome */}
      <path d="M4 14a7 7 0 0 1 14 0v1H4v-1Z" fill="currentColor" fillOpacity={0.22} />
      {/* Top button */}
      <circle cx="11" cy="6.2" r="0.9" fill="currentColor" />
      {/* Visor brim */}
      <path d="M4 15h14.5c2 0 3.5 1 3.5 2.2 0 .8-.7 1.3-1.8 1.3H5.5C4.5 18.5 4 17.5 4 16.5V15Z" />
    </svg>
  );
}
