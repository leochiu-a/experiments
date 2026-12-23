/** The mark: a clock face with one hour taken out. */
export function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle
        cx="16"
        cy="16"
        r="11"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeDasharray="57.6 11.5"
        transform="rotate(-60 16 16)"
        strokeLinecap="round"
      />
      <path
        d="M16 16 16 9.500M16 16 20.500 18.500"
        stroke="currentColor"
        strokeWidth="2.400"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Star() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 .8C8.600 5.500 10.500 7.400 15.200 8 10.500 8.600 8.600 10.500 8 15.200 7.400 10.500 5.500 8.600.8 8 5.500 7.400 7.400 5.500 8 .8Z"
        fill="currentColor"
      />
    </svg>
  );
}
export function Arrow({ to }: { to: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" style={{ scale: to === "left" ? "-1 1" : undefined }}>
      <path
        d="M3 8h9.500M8.500 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
