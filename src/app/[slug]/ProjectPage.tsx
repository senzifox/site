import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Background } from "@/components/Background/Background";
import { Blocks } from "@/components/blocks/Blocks";
import { Card } from "@/components/Card/Card";
import { Chips } from "@/components/Chips/Chips";
import { Footer } from "@/components/Footer/Footer";
import { HomeLink } from "@/components/HomeLink/HomeLink";
import { Icon } from "@/components/Icon/Icon";
import { LangSwitch } from "@/components/LangSwitch/LangSwitch";
import { ProjectIcon } from "@/components/ProjectIcon/ProjectIcon";
import { site } from "@/content/site";
import { sites } from "@/content/sites";
import type { Lang } from "@/content/types";
import { packLangs, packPath } from "@/lib/github/pack";
import {
  getProjectPage,
  getProjectsOrNone,
  projectDescription,
  projectLangChoice,
  projectLangs,
  projectPath,
  projectPreview,
  projectTopics,
} from "@/lib/github/projects";
import { wikiLangs, wikiPath } from "@/lib/github/wiki";
import { homePath } from "@/lib/lang";
import { pageMetadata } from "@/lib/metadata";
import { ProjectTint } from "./ProjectTint";
import styles from "./page.module.css";

const TEXT: Record<Lang, { download: string; pack: string; wiki: string; website: string }> = {
  ru: { download: "скачать", pack: "сборка", wiki: "вики", website: "сайт" },
  en: { download: "download", pack: "modpack", wiki: "wiki", website: "website" },
};

export type ProjectProps = { params: Promise<{ slug: string }> };

const loadProject = cache(async (slug: string, lang: Lang) => {
  const project = await getProjectPage(slug);
  if (!project || !projectLangs(project).includes(lang)) notFound();
  return project;
});

export const projectStaticParams = async (lang: Lang) =>
  (await getProjectsOrNone())
    .filter((project) => projectLangs(project).includes(lang))
    .map(({ slug }) => ({ slug }));

export const projectMetadata = async (slug: string, lang: Lang): Promise<Metadata> => {
  const project = await loadProject(slug, lang);
  return pageMetadata({
    title: `${project.name} · ${sites[lang].header.name}`,
    description: projectPreview(project, lang),
    path: projectPath(project.slug, lang),
    lang,
    languages: Object.fromEntries(
      projectLangs(project).map((each) => [each, projectPath(project.slug, each)]),
    ),
  });
};

const isExternal = (url: string) => {
  try {
    return new URL(url).host !== new URL(site.meta.url).host;
  } catch {
    return false;
  }
};

export async function ProjectPage({ slug, lang }: { slug: string; lang: Lang }) {
  const project = await loadProject(slug, lang);
  const { name, url, homepage, icon, colors, blocks, release } = project;
  const description = projectDescription(project, lang);
  const topics = projectTopics(project, lang);
  const { footer } = sites[lang];
  const text = TEXT[lang];
  const wikis = wikiLangs(project);
  const wikiLang = wikis.includes(lang) ? lang : wikis[0];
  const langLinks = Object.fromEntries(
    projectLangs(project).map((each) => [each, projectLangChoice(slug, each)]),
  );

  return (
    <ProjectTint colors={colors}>
      <Background />
      <main className={styles.main} lang={lang}>
        <div className={styles.bar}>
          <HomeLink href={homePath(lang)} />
          <LangSwitch current={lang} links={langLinks} />
        </div>
        <Card className={styles.hero}>
          <div className={styles.top}>
            <ProjectIcon name={name} src={icon} />
            <div className={styles.titles}>
              <h1 className={styles.name}>{name}</h1>
              {description && <p className={styles.summary}>{description}</p>}
            </div>
          </div>
          {topics.length > 0 && <Chips items={topics} />}
          <div className={styles.actions}>
            {release?.asset && (
              <a className={styles.download} href={`/${slug}/download`}>
                <Icon name="download" size={20} />
                {text.download} {release.tag}
              </a>
            )}
            {packLangs(project).includes(lang) && (
              <Link className={styles.download} href={packPath(slug, lang)}>
                <Icon name="download" size={20} />
                {text.pack}
              </Link>
            )}
            {wikiLang && (
              <Link className={styles.action} href={wikiPath(slug, wikiLang)} aria-label={text.wiki}>
                <Icon name="wiki" size={20} />
              </Link>
            )}
            {url && (
              <a
                className={styles.action}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="github"
              >
                <Icon name="github" size={20} />
              </a>
            )}
            {homepage && isExternal(homepage) && (
              <a
                className={styles.action}
                href={homepage}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={text.website}
              >
                <Icon name="openInNew" size={20} />
              </a>
            )}
          </div>
        </Card>
        <Blocks blocks={blocks[lang] ?? []} lang={lang} />
        {footer && <Footer {...footer} lang={lang} />}
      </main>
    </ProjectTint>
  );
}
