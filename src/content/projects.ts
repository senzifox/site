import { profile } from "./profile";
import type { Block, ProjectDetails } from "./types";

const foxyfriendsRequirements = ["minecraft 26.3", "fabric loader 0.20.1+", "fabric api 0.165.0+"];

const foxyfriendsLinks: Block[] = [
  {
    type: "link",
    icon: "modrinth",
    label: "modrinth",
    value: "foxyfriends",
    href: "https://modrinth.com/mod/foxyfriends",
  },
  {
    type: "link",
    icon: "curseforge",
    label: "curseforge",
    value: "foxyfriends",
    href: "https://www.curseforge.com/minecraft/mc-mods/foxyfriends",
  },
];

const bllandOpening = {
  type: "date",
  date: "2026-12-29T14:00",
  timeZone: profile.timeZone,
  look: "big",
} as const;

const bllandChat = {
  type: "link",
  icon: "telegram",
  value: "blyadushnik_land",
  href: "https://t.me/blyadushnik_land",
} as const;

const bllandPackLauncher = {
  type: "link",
  icon: "prism",
  value: "prism launcher",
  href: "https://prismlauncher.org/download/",
} as const;

const bllandPackLauncherAlt = {
  type: "link",
  icon: "beggar",
  value: "prism launcher cracked",
  href: "https://github.com/Diegiwg/PrismLauncher-Cracked/releases/latest",
} as const;

export const projectDetails: Record<string, ProjectDetails> = {
  blland: {
    local: { name: "blland", topics: {} },
    icon: "/blland-icon.png",
    colors: { accent: "#ff6fae", glow: "194 60 125", deepGlow: "140 34 84" },
    description: {
      ru: "блядушник факин ленд, 4 сезон. майнкрафт-сервер, где ****, ****** и *****",
      en: "blyadushnik fuckin land, season 4. a minecraft server where ****, ****** and *****",
    },
    preview: {
      ru: "бл*душник ф*кин ленд, 4 сезон. майнкрафт-сервер, где ****, ****** и *****",
      en: "bly*dushnik f*ckin land, season 4. a minecraft server where ****, ****** and *****",
    },
    blocks: {
      ru: [
        {
          ...bllandOpening,
          label: "до открытия осталось",
          hint: "дата примерная, неудобно? пиши в чат",
          doneText: "всё, открываемся!!",
        },
        {
          type: "steps",
          label: "что тут будет",
          items: [
            "мир на старте всего 1000x1000 блоков, расширяется за ачивки",
            "расы, у каждой свои плюсы и минусы. можно быть котом, лягушкой или медным големом",
            "голосовой чат",
            "незер и энд закрыты, откроем по ходу",
          ],
        },
        { ...bllandChat, label: "чат", note: "синк с майн чатом, удобно" },
      ],
      en: [
        {
          ...bllandOpening,
          label: "until opening",
          hint: "the date is approximate. doesn't work for you? tell us in the chat",
          doneText: "that's it, we're opening!!",
        },
        {
          type: "steps",
          label: "what to expect",
          items: [
            "the world starts at just 1000x1000 blocks and expands for advancements",
            "races, each with its own pros and cons. you can be a cat, a frog or a copper golem",
            "voice chat",
            "the nether and the end are closed, we'll open them along the way",
          ],
        },
        { ...bllandChat, label: "chat", note: "synced with the minecraft chat, handy" },
      ],
    },
    pack: {
      file: "https://senzi.dev/blland/pack/blland.zip",
      pages: {
        ru: {
          description: "сборка, где всё уже настроено под blland. моды искать не надо, они внутри",
          blocks: [
            {
              type: "steps",
              label: "как зайти",
              isOrdered: true,
              items: [
                "поставь prism launcher, если его ещё нет",
                "скачай сборку и перетащи архив в окно лаунчера. распаковывать не надо",
                "запусти и подожди, в первый раз скачается около 200 мб модов",
                "жми «играть на blland» в меню, не пускает или вы из У? там же есть «запасной вход»",
                "выбери расу, а дальше разберёшься :3",
              ],
              note: "без сборки низя, обновляется она сама, когда запускаешь игру",
            },
            { ...bllandPackLauncher, label: "лаунчер" },
            { ...bllandPackLauncherAlt, label: "лаунчер если вы нищий" },
            {
              type: "steps",
              label: "что внутри",
              items: [
                "foxyfriends, наш мод. лис можно приручить, и они будут тебе помогать",
                "голосовой чат, чтобы орать на соседей",
                "figura, чтобы поставить себе свою модельку",
                "русский перевод модов, и ачивок тоже",
                "sodium и ещё куча модов, чтобы меньше лагало",
                "приближение камеры и iris для шейдеров. сами шейдеры ставь какие хочешь",
                "новые биомы незера и энда. увидишь, когда откроем",
              ],
            },
          ],
        },
        en: {
          description:
            "a modpack with everything already set up for blland. no need to hunt for mods, they're inside",
          blocks: [
            {
              type: "steps",
              label: "how to join",
              isOrdered: true,
              items: [
                "install prism launcher if you don't have it yet",
                "download the modpack and drag the archive into the launcher window. no need to unpack it",
                "launch it and wait, the first time it downloads about 200 mb of mods",
                "press «играть на blland» in the menu, that's the play button. can't get in, or are you from U? there's also «запасной вход», the backup one",
                "choose a race, you'll figure out the rest :3",
              ],
              note: "nope, not without the modpack. it updates itself when you launch the game",
            },
            { ...bllandPackLauncher, label: "launcher" },
            { ...bllandPackLauncherAlt, label: "launcher if you're broke" },
            {
              type: "steps",
              label: "what's inside",
              items: [
                "foxyfriends, our own mod. you can tame foxes, and they'll help you out",
                "voice chat, for yelling at your neighbors",
                "figura, so you can use your own player model",
                "russian translation of the mods, advancements too",
                "sodium and a bunch of other mods to cut down on lag",
                "zoom, and iris for shaders. use whatever shaders you like",
                "new nether and end biomes. you'll see them once we open those",
              ],
            },
          ],
        },
      },
    },
  },
  foxyfriends: {
    icon: "src/main/resources/assets/foxyfriends/icon.png",
    wiki: { ru: "wiki/ru.md", en: "wiki/en.md" },
    blocks: {
      ru: [
        {
          type: "text",
          title: "пысы. лисы более дружелюбны чем люди",
        },
        {
          type: "text",
          title: "описание",
          text: "мод добавляет в майнкрафт возможность приручать лис которые будут помогать вам в приключениях",
        },
        { type: "list", label: "требования", items: foxyfriendsRequirements },
        ...foxyfriendsLinks,
      ],
      en: [
        {
          type: "text",
          title: "ps. foxes are friendlier than people",
        },
        {
          type: "text",
          title: "description",
          text: "the mod lets you tame foxes in minecraft, and they will help you on your adventures",
        },
        { type: "list", label: "requirements", items: foxyfriendsRequirements },
        ...foxyfriendsLinks,
      ],
    },
  },
  dualgate: { icon: "src/main/resources/assets/dualgate/icon.png" },
  chatferry: {},
};
