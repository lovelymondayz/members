interface MarkProps {
  className?: string
}

/** The logo: a member card with its white data panel. Takes the text colour; the panel shows the ground. */
export default function Mark({ className = 'h-8 w-8' }: MarkProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M5 6h22a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Zm1 9a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6Z"
      />
      <path fill="currentColor" d="M21 16.5h5v5h-5zM7 18h8a1 1 0 0 1 0 2H7a1 1 0 0 1 0-2Z" />
    </svg>
  )
}
