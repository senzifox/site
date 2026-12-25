import type { CSSProperties, ReactNode } from "react";
import type { ProjectColors } from "@/content/types";

type Props = { colors: ProjectColors | null; children: ReactNode };

export function ProjectTint({ colors, children }: Props) {
  if (!colors) return children;

  const variables = { "--accent": colors.accent, "--glow": colors.glow, "--glow2": colors.deepGlow };

  return <div style={variables as CSSProperties}>{children}</div>;
}
