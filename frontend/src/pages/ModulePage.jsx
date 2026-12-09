function ModulePage({ title, description }) {
  return (
    <main className="main-content">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">TU ESPACIO FINANCIERO</p>
          <h1 className="topbar__title">{title}</h1>
        </div>
      </header>

      <section className="activity-panel module-placeholder" aria-labelledby="module-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">PRÓXIMAMENTE</p>
            <h2 id="module-title">{title}</h2>
          </div>
        </div>
        <div className="empty-state">
          <p className="empty-state__title">Estamos preparando esta sección</p>
          <p className="empty-state__description">{description}</p>
        </div>
      </section>
    </main>
  )
}

export default ModulePage
