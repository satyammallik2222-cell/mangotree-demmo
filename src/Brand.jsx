// The cafe's own mark, drawn from a transparent mask so it takes the text colour.
export function BrandMark() {
  const mask = 'url(./assets/mark.png)';
  return <span className="brand-mark" aria-hidden="true" style={{ WebkitMaskImage: mask, maskImage: mask }} />;
}
