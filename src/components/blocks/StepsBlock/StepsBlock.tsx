import { LabeledCard } from "@/components/Card/Card";
import type { StepsBlock as Props } from "@/content/types";
import styles from "./StepsBlock.module.css";

export function StepsBlock({ label, items, isOrdered = false, note }: Props) {
  if (items.length === 0) return null;

  const List = isOrdered ? "ol" : "ul";

  return (
    <LabeledCard label={label}>
      <List className={styles.items}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </List>
      {note && <p className={styles.note}>{note}</p>}
    </LabeledCard>
  );
}
