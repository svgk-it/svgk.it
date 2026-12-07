// A logo tile that links to the logo's page. No hooks, so server pages can render it.
import Link from "next/link";
import { resolveAsset, type Logo } from "@/lib/logo-utils";

export function LogoTile({ logo, label }: { logo: Logo; label?: string }) {
  return (
    <Link
      href={`/logo/${logo.id}`}
      className="group block w-full rounded-[20px] bg-paper p-2 text-left shadow-raised transition-colors duration-150 hover:bg-tile"
    >
      <span className="dots relative grid aspect-[4/3] place-items-center rounded-xl bg-tile transition-colors duration-150 group-hover:bg-tile-hover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveAsset(logo.route, "dark")}
          alt={`${logo.title} logo`}
          loading="lazy"
          decoding="async"
          className="size-11 object-contain transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none"
        />
      </span>
      <span className="flex items-baseline justify-between gap-2 px-1.5 pb-1 pt-2.5">
        <span className="truncate text-sm font-medium">
          {label ?? logo.title}
          {logo.aliases?.length ? <span className="font-normal text-muted"> ({logo.aliases[0]})</span> : null}
        </span>
        <span className="shrink-0 text-xs text-muted">{logo.categories[0]}</span>
      </span>
    </Link>
  );
}
