# senzi.dev

personal card site with live blocks, like now playing spotify and steam, neofetch-style version for the terminal

```sh
curl senzi.dev
curl senzi.dev/short
curl senzi.dev/full
curl senzi.dev/about
```

## stack

next.js 16 (app router, standalone output), react 19, typescript  
css modules, motion  
leva for dev menu  
biome, vitest  
pnpm, node 26  
docker, github actions, ghcr, nginx

## layout

```
deploy/           dockerfile, compose, deploy script, nginx configs, goaccess and goatcounter stats
scripts/          generators for the avatar, background, icons, footer tail and ascii fox
src/app/[slug]/   project pages built from github repos and local entries, modpack pages, download redirects
src/app/api/      spotify, steam and health endpoints, dev-only tuning and presets routes
src/app/terminal/ plain-text pages for curl, wget and friends
src/components/   ui and content blocks, the dev menu
src/content/      texts, links, project details, theme, terminal layout
src/lib/          data providers, terminal renderer, effect defaults and tuning
src/proxy.ts      user-agent routing between the site and the terminal version
```

## local setup

```sh
pnpm install
cp .env.example .env.local
pnpm dev
```

`.env.local` needs just for spotify and steam blocks, without them the blocks just stay idle, project block and pages work without them, but unauthenticated github api allows only 60 requests per hour per ip (with the current update timer, this limit wont be reached, but still)

| variable                                     | where to get it                                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` | [spotify developer dashboard](https://developer.spotify.com/dashboard/), redirect url `http://127.0.0.1:8888/callback` |
| `SPOTIFY_REFRESH_TOKEN`                      | `pnpm spotify:auth`                                                                                                    |
| `STEAM_API_KEY`                              | [steam web api key](https://steamcommunity.com/dev/apikey)                                                             |
| `STEAM_ID`                                   | [64-bit id or vanity name from the profile url](https://steamdb.com/en/tools/steam-id-finder)                          |
| `GITHUB_TOKEN`                               | [fine-grained token](https://github.com/settings/personal-access-tokens), public repositories read-only                |
| `GOATCOUNTER_TOKEN`                          | goatcounter api token with the count permission, only for download events in production                                |

## scripts

| command             | what it does                                                                    |
| ------------------- | ------------------------------------------------------------------------------- |
| `pnpm check`        | lint, typecheck and tests                                                       |
| `pnpm avatar`       | builds the avatar, its silhouette, the cutout and favicons from `assets/avatar` |
| `pnpm background`   | compresses the background from `assets/background` into avif and webp           |
| `pnpm icons`        | regenerates the icon subset from iconify                                        |
| `pnpm tail`         | regenerates the footer tail animation                                           |
| `pnpm fox`          | regenerates the ascii fox for the terminal version                              |
| `pnpm docker:local` | builds the image and runs it with `.env.local`                                  |

## dev menu

only in `pnpm dev`, open it with the `dev` button in the corner or the `` ` `` key

- live sliders for avatar sparks, flip and its hint, flashlight, card glow, copy burst, background, header line and footer tail
- palette colors as a live preview, they are never saved
- slow motion, pause and fps graph
- a list of changed values with a reset for each
- presets, kept locally in `docs/tuning-presets.json`
- "write to code" saves values to `src/lib/tuningDefaults.ts`

until then values live in localStorage, so they survive a reload

## deploy

a push to main runs checks, builds the image on github runners, pushes it to ghcr and deploys it on the server through a self-hosted runner. `deploy/deploy.sh` waits for the healthcheck and rolls back to the previous image if it fails. the footer and `curl senzi.dev` show the deployed commit and when it was built

## license

the code is under the [mit license](LICENSE), the content is not: information in `src/content`, photos and images in `assets` and `public` (except the background art, is linked from the footer, and the prism launcher logo), and the generated avatar, silhouette, favicons and ascii arts are © senzifox, all rights reserved.

`assets/icons/prism.svg` is a monochrome version of the [prism launcher](https://github.com/PrismLauncher/PrismLauncher) logo by AutiOne, Boba, ely, Fulmine, gon sawa, Pankakes, tobimori and Zeke, under [cc by-sa 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
