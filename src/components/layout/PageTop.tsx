/**
 * The strip under the fixed header on a scene page. It is the same colour the scenes start from, so the page opens on
 * one continuous night ground, and it keeps the header on its night theme.
 */
export function PageTop() {
  return <div aria-hidden="true" data-header-theme="night" className="h-16 bg-[var(--handoff-top)]" />;
}
