import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { packLangs, packPath } from "@/lib/github/pack";
import { getProjectsOrNone, projectLangs, projectPath } from "@/lib/github/projects";
import { wikiLangs, wikiPath } from "@/lib/github/wiki";
import { homePath, LANGS } from "@/lib/lang";

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const projects = await getProjectsOrNone();
  return [
    ...LANGS.map((lang) => ({
      url: new URL(homePath(lang), site.meta.url).toString(),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 1,
    })),
    ...projects.flatMap((project) =>
      projectLangs(project).map((lang) => ({
        url: new URL(projectPath(project.slug, lang), site.meta.url).toString(),
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ),
    ...projects.flatMap((project) =>
      packLangs(project).map((lang) => ({
        url: new URL(packPath(project.slug, lang), site.meta.url).toString(),
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ),
    ...projects.flatMap((project) =>
      wikiLangs(project).map((lang) => ({
        url: new URL(wikiPath(project.slug, lang), site.meta.url).toString(),
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ),
  ];
}
