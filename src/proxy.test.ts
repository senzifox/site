import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { terminal } from "@/content/terminal";
import { config, proxy, translatedPages } from "./proxy";

const request = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(new URL(path, "https://senzi.dev"), { headers });

describe("proxy matcher", () => {
  it("covers every terminal variant and translated page", () => {
    const terminalPaths = Object.keys(terminal).map((variant) => (variant === "main" ? "/" : `/${variant}`));
    expect([...config.matcher].sort()).toEqual([...terminalPaths, ...Object.keys(translatedPages)].sort());
  });
});

describe("proxy for translated projects", () => {
  const slug = "foxyfriends";

  it("sends foreign browsers to the english page", () => {
    const response = proxy(request(`/${slug}`, { "accept-language": "de-DE,de;q=0.9" }));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`https://senzi.dev/${slug}/en`);
  });

  it("keeps russian browsers and requests without a language", () => {
    expect(
      proxy(request(`/${slug}`, { "accept-language": "ru-RU,ru;q=0.9,en;q=0.8" })).headers.get("location"),
    ).toBeNull();
    expect(proxy(request(`/${slug}`)).headers.get("location")).toBeNull();
  });

  it("prefers the saved choice over the browser language", () => {
    const response = proxy(request(`/${slug}`, { "accept-language": "en-US", cookie: "lang=ru" }));
    expect(response.headers.get("location")).toBeNull();
  });

  it("saves an explicit choice and drops it from the url", () => {
    const toEnglish = proxy(request(`/${slug}?lang=en`, { "accept-language": "ru" }));
    expect(toEnglish.headers.get("location")).toBe(`https://senzi.dev/${slug}/en`);
    expect(toEnglish.cookies.get("lang")?.value).toBe("en");

    const toRussian = proxy(request(`/${slug}?lang=ru`, { "accept-language": "en" }));
    expect(toRussian.headers.get("location")).toBe(`https://senzi.dev/${slug}`);
    expect(toRussian.cookies.get("lang")?.value).toBe("ru");
  });
});

describe("proxy for translated wikis", () => {
  it("sends foreign browsers to the english wiki and saves an explicit choice", () => {
    const foreign = proxy(request("/foxyfriends/wiki", { "accept-language": "de-DE" }));
    expect(foreign.headers.get("location")).toBe("https://senzi.dev/foxyfriends/wiki/en");

    const toRussian = proxy(request("/foxyfriends/wiki?lang=ru", { "accept-language": "en" }));
    expect(toRussian.headers.get("location")).toBe("https://senzi.dev/foxyfriends/wiki");
    expect(toRussian.cookies.get("lang")?.value).toBe("ru");
  });
});

describe("proxy for translated packs", () => {
  it("sends foreign browsers to the english pack", () => {
    const foreign = proxy(request("/blland/pack", { "accept-language": "de-DE" }));
    expect(foreign.headers.get("location")).toBe("https://senzi.dev/blland/pack/en");
    expect(proxy(request("/blland/pack")).headers.get("location")).toBeNull();
  });
});

describe("proxy for the home page", () => {
  it("keeps terminals on the terminal page whatever the language", () => {
    const response = proxy(request("/", { "user-agent": "curl/8.10", "accept-language": "en" }));
    expect(response.headers.get("x-middleware-rewrite")).toBe("https://senzi.dev/terminal/main");
  });

  it("sends foreign browsers to the english home and saves an explicit choice", () => {
    expect(proxy(request("/", { "accept-language": "en-US" })).headers.get("location")).toBe(
      "https://senzi.dev/en",
    );
    expect(proxy(request("/", { "accept-language": "ru-RU" })).headers.get("location")).toBeNull();
    expect(proxy(request("/")).headers.get("location")).toBeNull();

    const toEnglish = proxy(request("/?lang=en", { "accept-language": "ru" }));
    expect(toEnglish.headers.get("location")).toBe("https://senzi.dev/en");
    expect(toEnglish.cookies.get("lang")?.value).toBe("en");
  });

  it("keeps the rest of the query when switching languages", () => {
    expect(proxy(request("/?utm_source=x", { "accept-language": "en-US" })).headers.get("location")).toBe(
      "https://senzi.dev/en?utm_source=x",
    );
    expect(proxy(request("/?lang=en&utm_source=x")).headers.get("location")).toBe(
      "https://senzi.dev/en?utm_source=x",
    );
  });
});
