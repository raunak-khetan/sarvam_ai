export default function PageLoading({ message = "Getting things ready…" }: { message?: string }) {
  return (
    <main className="app-shell app-loading" role="status" aria-live="polite" aria-label={message}>
      <div className="loading-content">
        <span className="loading-orbit" aria-hidden="true">
          <span className="loading-mark">✳</span>
        </span>
        <strong>apni boli</strong>
        <span className="loading-message">{message}</span>
        <span className="loading-dots" aria-hidden="true"><i /><i /><i /></span>
      </div>
    </main>
  );
}
