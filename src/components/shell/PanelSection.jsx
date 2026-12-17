export default function PanelSection({ title, children }) {
  return (
    <section>
      <h2 className="m-0 mb-2 font-ui text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">{title}</h2>
      {children}
    </section>
  )
}
