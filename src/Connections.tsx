import type { Strings } from './i18n'

type Props = { t: Strings; onPaste: () => void }

/** Placeholders for automatic sources, plus the manual way that already works. */
export default function Connections({ t, onPaste }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-muted text-sm">{t.connectIntro}</p>
      {[
        { name: 'WhatsApp', text: t.connectWhatsapp },
        { name: t.email, text: t.connectEmail },
      ].map((source) => (
        <section key={source.name} className="border-line bg-card space-y-2 rounded-3xl border p-4 shadow-sm">
          <h3 className="font-semibold">{source.name}</h3>
          <p className="text-muted text-sm">{source.text}</p>
          <button type="button" disabled className="field text-muted w-full cursor-not-allowed opacity-70">
            {t.comingSoon}
          </button>
        </section>
      ))}
      <button type="button" onClick={onPaste} className="bg-brand text-ink min-h-11 w-full cursor-pointer rounded-xl font-semibold">
        {t.pasteNow}
      </button>
    </div>
  )
}
