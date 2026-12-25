export default function Avatar({ name }: { name: string }) {
  const initial = [...name.trim()][0]?.toUpperCase()

  return (
    <span
      aria-hidden="true"
      className="bg-brand text-ink font-logo border-card grid size-11 shrink-0 place-items-center rounded-full border-2 text-xl"
    >
      {initial ?? (
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-4 4.5-5 8-5s6.5 1 8 5" strokeLinecap="round" />
        </svg>
      )}
    </span>
  )
}
