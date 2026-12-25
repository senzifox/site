import { profile } from "@/content/profile";
import { projectDetails } from "@/content/projects";
import type { Block, Lang, Pack, ProjectColors, ProjectDetails } from "@/content/types";
import { HttpError } from "@/lib/http";
import { DEFAULT_LANG, LANGS, langChoice, langPath } from "@/lib/lang";

export const PROJECTS_REVALIDATE_S = 900;

const TIMEOUT_MS = 5_000;

export type Project = {
  slug: string;
  name: string;
  repo: string | null;
  description: string;
  descriptions: Partial<Record<Lang, string>>;
  previews: Partial<Record<Lang, string>>;
  topics: string[];
  localTopics: Partial<Record<Lang, string[]>>;
  url: string | null;
  homepage: string | null;
  icon: string | null;
  colors: ProjectColors | null;
  blocks: Partial<Record<Lang, Block[]>>;
  wiki: Partial<Record<Lang, string>>;
  pack: Pack | null;
};

export type ProjectRelease = { tag: string; page: string; asset: string | null };

export type ProjectPage = Project & { release: ProjectRelease | null };

export type GithubRepo = {
  name: string;
  full_name: string;
  description: string | null;
  topics?: string[];
  html_url: string;
  homepage: string | null;
  fork: boolean;
  archived: boolean;
  private: boolean;
  pushed_at: string;
};

export type GithubRelease = {
  tag_name: string;
  html_url: string;
  assets: { name: string; browser_download_url: string }[];
};

export const rawUrl = (repo: string, path: string) =>
  `https://raw.githubusercontent.com/${repo}/HEAD/${path.replace(/^\.?\//, "")}`;

const listedRank = (details: Record<string, ProjectDetails>, slug: string) => {
  const slugs = Object.keys(details);
  const index = slugs.indexOf(slug);
  return index === -1 ? slugs.length : index;
};

const toLocalProjects = (details: Record<string, ProjectDetails>): Project[] =>
  Object.entries(details).flatMap(
    ([slug, { local, icon, colors, description, preview, blocks, wiki, pack }]) =>
      local
        ? [
            {
              slug,
              name: local.name,
              repo: null,
              description: description?.[DEFAULT_LANG] ?? "",
              descriptions: description ?? {},
              previews: preview ?? {},
              topics: local.topics[DEFAULT_LANG] ?? [],
              localTopics: local.topics,
              url: null,
              homepage: null,
              icon: icon ?? null,
              colors: colors ?? null,
              blocks: blocks ?? {},
              wiki: wiki ?? {},
              pack: pack ?? null,
            },
          ]
        : [],
  );

const toRepoProjects = (
  repos: GithubRepo[],
  topic: string,
  details: Record<string, ProjectDetails>,
): Project[] =>
  repos
    .filter((repo) => !repo.fork && !repo.private && repo.topics?.includes(topic))
    .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
    .map((repo) => {
      const slug = repo.name.toLowerCase();
      const {
        icon,
        colors = null,
        description = {},
        preview = {},
        blocks = {},
        wiki = {},
        pack = null,
      } = details[slug] ?? {};
      return {
        slug,
        name: repo.name,
        repo: repo.full_name,
        description: repo.description?.trim() ?? "",
        descriptions: description,
        previews: preview,
        topics: (repo.topics ?? []).filter((name) => name !== topic),
        localTopics: {},
        url: repo.html_url,
        homepage: repo.homepage?.trim() || null,
        icon: icon ? rawUrl(repo.full_name, icon) : null,
        colors,
        blocks,
        wiki,
        pack,
      };
    });

export const toProjects = (
  repos: GithubRepo[],
  topic: string,
  details: Record<string, ProjectDetails> = {},
): Project[] =>
  [...toRepoProjects(repos, topic, details), ...toLocalProjects(details)].sort(
    (a, b) => listedRank(details, a.slug) - listedRank(details, b.slug),
  );

export const projectPath = (slug: string, lang: Lang) => langPath(`/${slug}`, lang);

export const projectLangChoice = (slug: string, lang: Lang) =>
  langChoice(projectPath(slug, DEFAULT_LANG), lang);

export const projectLangs = ({ blocks }: Pick<Project, "blocks">) =>
  LANGS.filter((lang) => lang === DEFAULT_LANG || blocks[lang]);

export const projectPathIn = (project: Pick<Project, "slug" | "blocks">, lang: Lang) =>
  projectPath(project.slug, projectLangs(project).includes(lang) ? lang : DEFAULT_LANG);

export const projectDescription = ({ description, descriptions }: Project, lang: Lang) =>
  descriptions[lang] ?? description;

export const projectPreview = (project: Project, lang: Lang) =>
  project.previews[lang] ?? projectDescription(project, lang);

export const projectTopics = ({ topics, localTopics }: Project, lang: Lang) => localTopics[lang] ?? topics;

export const toRelease = (release: GithubRelease): ProjectRelease => {
  const asset = release.assets.find(({ name }) => !/sources|javadoc|-dev\b/i.test(name)) ?? release.assets[0];
  return { tag: release.tag_name, page: release.html_url, asset: asset?.browser_download_url ?? null };
};

const githubFetch = async (what: string, url: string) => {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    next: { revalidate: PROJECTS_REVALIDATE_S },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "User-Agent": "senzi.dev",
      Accept: "application/vnd.github+json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new HttpError(what, response);
  return response;
};

export const getRawText = async (repo: string, path: string) => {
  const response = await fetch(rawUrl(repo, path), {
    next: { revalidate: PROJECTS_REVALIDATE_S },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "User-Agent": "senzi.dev" },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new HttpError("GitHub raw", response);
  return response.text();
};

export const getProjects = async () => {
  const response = await githubFetch(
    "GitHub repos",
    `https://api.github.com/users/${profile.handle}/repos?type=owner&per_page=100`,
  );
  return toProjects(
    response ? ((await response.json()) as GithubRepo[]) : [],
    profile.handle,
    projectDetails,
  );
};

export const getProjectsOrNone = async () => {
  try {
    return await getProjects();
  } catch (error) {
    console.error(error);
    return toLocalProjects(projectDetails);
  }
};

export const findProject = async (slug: string) => {
  const isAsked = (project: Project) => project.slug === slug;
  return toLocalProjects(projectDetails).find(isAsked) ?? (await getProjects()).find(isAsked);
};

export const getRelease = async (repo: string) => {
  const response = await githubFetch(
    "GitHub release",
    `https://api.github.com/repos/${repo}/releases/latest`,
  );
  return response ? toRelease((await response.json()) as GithubRelease) : null;
};

export const getProjectPage = async (slug: string): Promise<ProjectPage | null> => {
  const project = await findProject(slug);
  if (!project) return null;
  return { ...project, release: project.repo ? await getRelease(project.repo) : null };
};
