import type { IconName } from "@/components/Icon/icons";
import type { DateLook, DateMode } from "@/lib/countdown";

export type Social = { icon: IconName; label: string } & ({ href: string } | { copy: string });

export type SpotifyBlock = {
  type: "spotify";
  label: string;
  idleText: string;
  idleHint?: string;
  href?: string;
};

export type SteamBlock = {
  type: "steam";
  label: string;
  idleText: string;
  idleHint?: string;
  recentHint?: string;
  href?: string;
};

export type TextBlock = { type: "text"; title?: string; text?: string };

export type CopyBlock = { type: "copy"; icon: IconName; label: string; value: string };

export type LinkBlock = {
  type: "link";
  icon: IconName;
  label: string;
  value: string;
  href: string;
  note?: string;
};

export type ListBlock = { type: "list"; label?: string; items: string[] };

export type StepsBlock = {
  type: "steps";
  label?: string;
  items: string[];
  isOrdered?: boolean;
  note?: string;
};

export type CodeBlock = { type: "code"; label?: string; lines: string[] };

export type StatusState = "online" | "busy" | "offline";

export type StatusBlock = { type: "status"; label?: string; text: string; state?: StatusState };

export type ClockBlock = { type: "clock"; label?: string; timeZone: string };

export type DateBlock = {
  type: "date";
  label?: string;
  date: string;
  timeZone: string;
  mode?: DateMode;
  look?: DateLook;
  progress?: string;
  hint?: string;
  doneText?: string;
};

export type ProjectsBlock = { type: "projects"; label?: string };

export type Lang = "ru" | "en";

export type LocalProject = { name: string; topics: Partial<Record<Lang, string[]>> };

export type ProjectColors = { accent: string; glow: string; deepGlow: string };

export type PackPageContent = { description: string; blocks: Block[] };

export type Pack = { file: string; pages: Partial<Record<Lang, PackPageContent>> };

export type ProjectDetails = {
  local?: LocalProject;
  colors?: ProjectColors;
  icon?: string;
  description?: Partial<Record<Lang, string>>;
  preview?: Partial<Record<Lang, string>>;
  blocks?: Partial<Record<Lang, Block[]>>;
  wiki?: Partial<Record<Lang, string>>;
  pack?: Pack;
};

export type Block =
  | SpotifyBlock
  | SteamBlock
  | TextBlock
  | CopyBlock
  | LinkBlock
  | ListBlock
  | StepsBlock
  | CodeBlock
  | StatusBlock
  | ClockBlock
  | DateBlock
  | ProjectsBlock;

export type Site = {
  meta: { title: string; description: string; url: string; locale: string; keywords?: string[] };
  header: {
    name: string;
    lineAbove?: string[];
    lineBelow?: string;
    socials: Social[];
  };
  blocks: Block[];
  footer?: FooterContent;
  notFound: string;
};

export type FooterContent = { text: string; links?: { label: string; href: string }[]; build?: string };

export type TerminalRow =
  | { type: "title"; user: string; host: string; subtitle?: string }
  | { type: "blank" }
  | { type: "palette" }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullet"; text: string }
  | { type: "text"; key: string; value: string }
  | { type: "list"; key: string; items: string[] }
  | { type: "links"; key: string; handle: string; services: string[] }
  | { type: "status"; key: string; text: string; state?: StatusState }
  | { type: "clock"; key: string; timeZone: string }
  | { type: "spotify"; key: string; idleText: string }
  | { type: "steam"; key: string; idleText: string; recentText?: string }
  | { type: "github"; key: string; user: string; idleText: string }
  | { type: "uptime"; key: string }
  | { type: "deploy"; key: string };
