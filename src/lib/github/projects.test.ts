import { afterEach, describe, expect, it, vi } from "vitest";
import { projectDetails } from "@/content/projects";
import { packLangs } from "./pack";
import {
  type GithubRepo,
  getProjectsOrNone,
  projectDescription,
  projectLangChoice,
  projectLangs,
  projectPath,
  projectPathIn,
  projectPreview,
  projectTopics,
  toProjects,
  toRelease,
} from "./projects";

const repo = (name: string, overrides: Partial<GithubRepo> = {}): GithubRepo => ({
  name,
  full_name: `fox/${name}`,
  description: `${name} description`,
  topics: ["fox", "java"],
  html_url: `https://github.com/fox/${name}`,
  homepage: "",
  fork: false,
  archived: false,
  private: false,
  pushed_at: "2026-10-01T00:00:00Z",
  ...overrides,
});

describe("toProjects", () => {
  it("keeps own public repos with the topic, newest push first", () => {
    const projects = toProjects(
      [
        repo("old"),
        repo("New", { pushed_at: "2026-11-01T00:00:00Z" }),
        repo("untagged", { topics: ["java"] }),
        repo("forked", { fork: true }),
      ],
      "fox",
    );
    expect(projects.map(({ slug }) => slug)).toEqual(["new", "old"]);
  });

  it("keeps the order of local details and puts unlisted repos last", () => {
    const projects = toProjects(
      [
        repo("unlisted", { pushed_at: "2026-12-01T00:00:00Z" }),
        repo("second", { pushed_at: "2026-11-01T00:00:00Z" }),
        repo("First"),
      ],
      "fox",
      { first: {}, second: {} },
    );
    expect(projects.map(({ slug }) => slug)).toEqual(["first", "second", "unlisted"]);
  });

  it("hides the marker topic and empty homepages", () => {
    const [project] = toProjects([repo("mod")], "fox");
    expect(project).toMatchObject({
      name: "mod",
      repo: "fox/mod",
      topics: ["java"],
      homepage: null,
      icon: null,
      blocks: {},
      wiki: {},
    });
  });

  it("adds local details to the matching repo", () => {
    const blocks = { ru: [{ type: "text" as const, text: "hi" }] };
    const wiki = { ru: "wiki/ru.md" };
    const [project] = toProjects([repo("Mod")], "fox", { mod: { icon: "./assets/icon.png", blocks, wiki } });
    expect(project).toMatchObject({
      icon: "https://raw.githubusercontent.com/fox/Mod/HEAD/assets/icon.png",
      blocks,
      wiki,
    });
  });
});

describe("local projects", () => {
  const details = {
    first: {},
    land: { local: { name: "land", topics: { ru: ["игра"], en: ["game"] } }, description: { ru: "мир" } },
    second: {},
  };

  it("stand among repos in the order of local details", () => {
    const projects = toProjects([repo("second"), repo("first"), repo("unlisted")], "fox", details);
    expect(projects.map(({ slug }) => slug)).toEqual(["first", "land", "second", "unlisted"]);
  });

  it("have no repo", () => {
    const [land] = toProjects([], "fox", details);
    expect(land).toMatchObject({
      slug: "land",
      name: "land",
      topics: ["игра"],
      description: "мир",
      repo: null,
      url: null,
      icon: null,
    });
  });

  it("translate their topics", () => {
    const [land] = toProjects([], "fox", details);
    expect(projectTopics(land, "ru")).toEqual(["игра"]);
    expect(projectTopics(land, "en")).toEqual(["game"]);
  });

  it("use the preview text for link previews and fall back to the description", () => {
    const [land] = toProjects([], "fox", {
      land: { ...details.land, description: { ru: "мир", en: "world" }, preview: { ru: "м*р" } },
    });
    expect(projectPreview(land, "ru")).toBe("м*р");
    expect(projectPreview(land, "en")).toBe("world");
  });

  describe("when github is down", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    it("stay listed", async () => {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
      vi.spyOn(console, "error").mockImplementation(() => {});
      const localSlugs = Object.keys(projectDetails).filter((slug) => projectDetails[slug].local);
      expect((await getProjectsOrNone()).map(({ slug }) => slug)).toEqual(localSlugs);
    });
  });
});

describe("project colors", () => {
  const colors = { accent: "#fff", glow: "1 2 3", deepGlow: "4 5 6" };

  it("belong to local and repo projects and are empty by default", () => {
    const projects = toProjects([repo("mod"), repo("plain")], "fox", {
      land: { local: { name: "land", topics: {} }, colors },
      mod: { colors },
      plain: {},
    });
    expect(projects.map((project) => project.colors)).toEqual([colors, colors, null]);
  });
});

describe("packs", () => {
  const pack = { file: "https://fox.dev/land.zip", pages: { ru: { description: "сборка", blocks: [] } } };

  it("belong to local and repo projects", () => {
    const projects = toProjects([repo("mod")], "fox", {
      land: { local: { name: "land", topics: {} }, pack },
      mod: { pack },
    });
    expect(projects.map((project) => project.pack)).toEqual([pack, pack]);
  });

  it("list only the languages they are written in", () => {
    const [land] = toProjects([], "fox", { land: { local: { name: "land", topics: {} }, pack } });
    expect(packLangs(land)).toEqual(["ru"]);
    expect(packLangs({ pack: null })).toEqual([]);
  });
});

describe("toRelease", () => {
  const release = (names: string[]) => ({
    tag_name: "v0.2.0",
    html_url: "https://github.com/fox/mod/releases/tag/v0.2.0",
    assets: names.map((name) => ({ name, browser_download_url: `https://dl/${name}` })),
  });

  it("skips sources jars", () => {
    expect(toRelease(release(["mod-sources.jar", "mod.jar"])).asset).toBe("https://dl/mod.jar");
  });

  it("has no asset without files", () => {
    expect(toRelease(release([])).asset).toBeNull();
  });
});

describe("project languages", () => {
  it("always has russian and adds languages with their own blocks", () => {
    expect(projectLangs({ blocks: {} })).toEqual(["ru"]);
    expect(projectLangs({ blocks: { en: [] } })).toEqual(["ru", "en"]);
  });

  it("keeps russian at the bare slug and chooses a language through the russian page", () => {
    expect(projectPath("mod", "ru")).toBe("/mod");
    expect(projectPath("mod", "en")).toBe("/mod/en");
    expect(projectLangChoice("mod", "en")).toBe("/mod?lang=en");
  });

  it("links to the page in the asked language when it exists", () => {
    expect(projectPathIn({ slug: "mod", blocks: { en: [] } }, "en")).toBe("/mod/en");
    expect(projectPathIn({ slug: "mod", blocks: {} }, "en")).toBe("/mod");
  });

  it("prefers a local description in the asked language", () => {
    const [project] = toProjects([repo("mod")], "fox", { mod: { description: { en: "a mod" } } });
    expect(projectDescription(project, "en")).toBe("a mod");
    expect(projectDescription(project, "ru")).toBe("mod description");
  });
});
