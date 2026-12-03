import type { ReactNode } from "react";

/**
 * A link to the GitHub repo. While site.github is unset it renders only in development,
 * outlined, so the spot is visible; production builds leave it out.
 */
export function RepoLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <span title="Set site.github in src/lib/site.ts to enable this link" className={`${className} cursor-not-allowed outline-1 outline-dashed outline-muted/60`}>
      {children}
    </span>
  );
}
