/** The mark: a descent curve drawn with its construction lines and anchor points. */
export function LogoMark({ size = 28, construction = true }: { size?: number; construction?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      {construction && (
        <>
          <line x1="3" y1="27" x2="27" y2="3" stroke="rgb(var(--construct))" strokeWidth="1" />
          <line x1="3" y1="27" x2="27" y2="27" stroke="rgb(var(--construct))" strokeWidth="1" />
        </>
      )}
      <path d="M3 27 Q 27 27 27 3" fill="none" stroke="rgb(var(--lime))" strokeWidth="3" />
      <circle cx="3" cy="27" r="2.6" fill="rgb(var(--paper))" />
      {construction && <circle cx="27" cy="27" r="2.6" fill="rgb(var(--paper))" />}
      <circle cx="27" cy="3" r="2.6" fill="rgb(var(--paper))" />
    </svg>
  );
}
