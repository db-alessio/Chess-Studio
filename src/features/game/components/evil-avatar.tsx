export function EvilAvatar({
  photo,
  name,
}: {
  photo: string | null;
  name: string;
}) {
  return (
    <div className="evil-avatar" aria-label={`Avatar di Evil ${name}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" />
      ) : (
        <svg viewBox="0 0 48 48" role="presentation" aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="oklch(0.9 0.02 20)" />
          <circle cx="24" cy="24" r="15" fill="oklch(0.93 0.055 85)" />
          <circle cx="18.5" cy="23" r="1.5" fill="oklch(0.25 0.02 90)" />
          <circle cx="29.5" cy="23" r="1.5" fill="oklch(0.25 0.02 90)" />
          <path d="M18 32c4-3 8-3 12 0" fill="none" stroke="oklch(0.25 0.02 90)" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
}
