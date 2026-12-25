/** Wordmark: the three i's step through the app's calm accent colors. */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`font-logo text-brand font-semibold tracking-wide ${className}`}>
      Task<span className="text-[#5b8ca6]">i</span>
      <span className="text-[#8b7bb5]">i</span>
      <span className="text-[#c98363]">i</span>
    </span>
  )
}
