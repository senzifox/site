import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Background } from "@/components/Background/Background";
import { Blocks } from "@/components/blocks/Blocks";
import { Card } from "@/components/Card/Card";
import { Footer } from "@/components/Footer/Footer";
import { HomeLink } from "@/components/HomeLink/HomeLink";
import { Icon } from "@/components/Icon/Icon";
import { LangSwitch } from "@/components/LangSwitch/LangSwitch";
import { ProjectIcon } from "@/components/ProjectIcon/ProjectIcon";
import { sites } from "@/content/sites";
import type { Lang } from "@/content/types";
import { packLangChoice, packLangs, packPath } from "@/lib/github/pack";
import { findProject, getProjectsOrNone, projectPathIn } from "@/lib/github/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectTint } from "../ProjectTint";
import styles from "../page.module.css";

const TEXT: Record<Lang, { title: (name: string) => string; download: string }> = {
  ru: { title: (name) => `сборка ${name}`, download: "скачать сборку" },
  en: { title: (name) => `${name} modpack`, download: "download the modpack" },
};

export type PackProps = { params: Promise<{ slug: string }> };

const loadPack = cache(async (slug: string, lang: Lang) => {
  const project = await findProject(slug);
  const page = project?.pack?.pages[lang];
  if (!project || !page) notFound();
  return { project, page };
});

export const packStaticParams = async (lang: Lang) =>
  (await getProjectsOrNone())
    .filter((project) => packLangs(project).includes(lang))
    .map(({ slug }) => ({ slug }));

export const packMetadata = async (slug: string, lang: Lang): Promise<Metadata> => {
  const { project, page } = await loadPack(slug, lang);
  return pageMetadata({
    title: `${TEXT[lang].title(project.name)} · ${sites[lang].header.name}`,
    description: page.description,
    path: packPath(slug, lang),
    lang,
    languages: Object.fromEntries(packLangs(project).map((each) => [each, packPath(slug, each)])),
  });
};

export async function PackPage({ slug, lang }: { slug: string; lang: Lang }) {
  const { project, page } = await loadPack(slug, lang);
  const { footer } = sites[lang];
  const text = TEXT[lang];
  const langLinks = Object.fromEntries(packLangs(project).map((each) => [each, packLangChoice(slug, each)]));

  return (
    <ProjectTint colors={project.colors}>
      <Background />
      <main className={styles.main} lang={lang}>
        <div className={styles.bar}>
          <HomeLink href={projectPathIn(project, lang)} label="$ cd .." />
          <LangSwitch current={lang} links={langLinks} />
        </div>
        <Card className={styles.hero}>
          <div className={styles.top}>
            <ProjectIcon name={project.name} src={project.icon} />
            <div className={styles.titles}>
              <h1 className={styles.name}>{text.title(project.name)}</h1>
              <p className={styles.summary}>{page.description}</p>
            </div>
          </div>
          <div className={styles.actions}>
            <a className={styles.download} href={`/${slug}/download`}>
              <Icon name="download" size={20} />
              {text.download}
            </a>
          </div>
        </Card>
        <Blocks blocks={page.blocks} lang={lang} />
        {footer && <Footer {...footer} lang={lang} />}
      </main>
    </ProjectTint>
  );
}
