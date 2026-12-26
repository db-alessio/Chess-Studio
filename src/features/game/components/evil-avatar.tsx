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
        <span className="evil-avatar-fallback" aria-hidden="true">E</span>
      )}
    </div>
  );
}
