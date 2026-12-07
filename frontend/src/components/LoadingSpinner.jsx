export default function LoadingSpinner({ label = 'Loading...', fullPage = false }) {
  return (
    <div className={`loading-state ${fullPage ? 'loading-state--full' : ''}`}>
      <div className="spinner-ring" aria-hidden="true" />
      <p className="loading-state__label">{label}</p>
    </div>
  );
}
