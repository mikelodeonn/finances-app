function SummaryCard({ label, amount, icon: Icon, tone = 'green', note }) {
  return (
    <article className="summary-card">
      <div className={`summary-card__icon summary-card__icon--${tone}`}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <p className="summary-card__label">{label}</p>
      <p className="summary-card__amount">{amount}</p>
      {note && <p className="summary-card__note">{note}</p>}
    </article>
  )
}

export default SummaryCard
