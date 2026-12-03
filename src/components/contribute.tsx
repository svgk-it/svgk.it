import { LuGitPullRequest, LuGithub, LuPlus, LuWrench } from "react-icons/lu";
import { repoUrl, requestLogoUrl } from "@/lib/contribute";
import { RepoLink } from "./repo-link";

const ways = [
  { icon: LuPlus, title: "Request a logo", text: "Open an issue with the brand's name and site. We'll find an official SVG." },
  { icon: LuGitPullRequest, title: "Add it yourself", text: "Put the SVG in public/extra, add an entry to src/data/additions.json and open a pull request." },
  { icon: LuWrench, title: "Fix one", text: "Outdated, blurry or missing a dark version? Use \"Report a problem\" on any logo." },
];

/** "Open source, built together" call to action under the gallery. */
export function Contribute() {
  return (
    <section aria-labelledby="contribute-title" className="mt-16 rounded-[22px] p-2 shadow-raised">
      <div className="dots rounded-2xl bg-tile px-6 py-10 text-center sm:px-10">
        <p className="inline-flex items-center gap-2 text-[13px] text-muted">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Open source
        </p>
        <h2 id="contribute-title" className="mx-auto mt-3 max-w-md text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          Missing a logo? Help us add it.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
          svgk.it is MIT licensed and built in the open. Anyone can request, add or fix a logo.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <RepoLink
            href={requestLogoUrl()}
            className="flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
          >
            <LuPlus className="size-4" /> Submit a logo
          </RepoLink>
          <RepoLink
            href={repoUrl()}
            className="flex h-10 items-center gap-2 rounded-full bg-paper px-5 text-sm font-medium transition-colors hover:bg-tile-hover"
          >
            <LuGithub className="size-4" /> View on GitHub
          </RepoLink>
        </div>
      </div>
      <ul className="grid gap-2 pt-2 sm:grid-cols-3">
        {ways.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-[18px] bg-tile p-4">
            <Icon className="size-4 text-muted" aria-hidden />
            <p className="mt-3 text-sm font-medium">{title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
