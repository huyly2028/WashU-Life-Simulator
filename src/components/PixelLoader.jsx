import '../styles/PixelLoader.css';

/**
 * Three pixel blocks lighting up in turn, with a short label. Used while
 * the real weather or the exam questions are on their way.
 */
export default function PixelLoader({ label, small = false }) {
  return (
    <span className={`pixel-loader${small ? ' pixel-loader--small' : ''}`} role="status">
      <span className="pixel-loader__blocks" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {label && <span className="pixel-loader__label">{label}</span>}
    </span>
  );
}
