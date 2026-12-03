import { site } from "./site";

/** Links into the repository's issue forms (.github/ISSUE_TEMPLATE). Empty while site.github is unset. */
function issueUrl(template: string, title: string) {
  if (!site.github) return "";
  const params = new URLSearchParams({ template, title });
  return `${site.github}/issues/new?${params}`;
}

export const requestLogoUrl = (name = "") => issueUrl("logo-request.yml", `[Logo] ${name}`.trim());
export const reportLogoUrl = (title: string) => issueUrl("logo-fix.yml", `[Fix] ${title}`);
export const repoUrl = () => site.github;
