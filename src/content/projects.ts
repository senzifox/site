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

export const projectDetails: Record<string, ProjectDetails> = {
  blland: {
    local: { name: "blland", topics: {} },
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
