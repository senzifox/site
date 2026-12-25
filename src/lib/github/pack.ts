import type { Lang } from "@/content/types";
import { DEFAULT_LANG, LANGS, langChoice, langPath } from "@/lib/lang";
import type { Project } from "./projects";

export const packPath = (slug: string, lang: Lang) => langPath(`/${slug}/pack`, lang);

export const packLangChoice = (slug: string, lang: Lang) => langChoice(packPath(slug, DEFAULT_LANG), lang);

export const packLangs = ({ pack }: Pick<Project, "pack">) => LANGS.filter((lang) => pack?.pages[lang]);
