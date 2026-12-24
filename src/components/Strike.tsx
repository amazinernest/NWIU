/**
 * The word "ugly" in headings, shown in the accent colour. (The client asked for the
 * crossed-out line to be removed, Dec 2026.)
 */
export function Strike({ children }: { children: string; variant?: 'a' | 'b' }) {
  return <span className="strike-word">{children}</span>;
}
