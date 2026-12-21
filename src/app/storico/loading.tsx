export default function StoricoLoading() {
  return (
    <main className="history-page" aria-label="Caricamento storico">
      {[1, 2, 3].map((item) => (
        <div className="history-skeleton" key={item} />
      ))}
    </main>
  );
}
