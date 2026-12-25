/** Wordmark: the three i's step through soft pastels. */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`font-logo text-brand-ink font-medium tracking-wide ${className}`}>
      Task<span className="text-[#8fc3ab]">i</span>
      <span className="text-[#9dbfe0]">i</span>
      <span className="text-[#bcaede]">i</span>
    </span>
  )
}
