interface SkeletonProps {
  className?: string
  label?: string
}

export default function Skeleton({ className = 'h-4 w-full', label = 'Loading' }: SkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div className={`animate-pulse rounded-xl bg-surface-alt ${className}`} aria-hidden="true" />
    </div>
  )
}
