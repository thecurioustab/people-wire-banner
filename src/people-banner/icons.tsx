/* Small inline icons for the card back. They inherit currentColor. */
const base = { width: "1em", height: "1em", viewBox: "0 0 24 24", "aria-hidden": true } as const;

export const Icon = {
  star: () => (
    <svg {...base} fill="currentColor">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
    </svg>
  ),
  doc: () => (
    <svg {...base} fill="currentColor">
      <path d="M7 2.5h7.2L19 7.3V19a2.5 2.5 0 0 1-2.5 2.5h-9.5A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5zM8 11h8v1.6H8zm0 3.4h8V16H8zm0-6.8h4.5v1.6H8z" />
    </svg>
  ),
  /** LinkedIn "in" mark */
  linkedin: () => (
    <svg {...base} fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h3.96V21H3zM9.6 9.75h3.8v1.54h.05c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.64 4.75 6.06V21h-3.96v-5.07c0-1.21-.02-2.77-1.69-2.77-1.69 0-1.95 1.32-1.95 2.68V21H9.6z" />
    </svg>
  ),
};
