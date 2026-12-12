import { Button, makeStyles, Text } from "@fluentui/react-components";

export type DemoState = "data" | "loading" | "error" | "empty";

const options: DemoState[] = ["data", "loading", "error", "empty"];

const useStyles = makeStyles({
  wrapper: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", padding: "12px 14px", border: "1px dashed #b8c5d6", borderRadius: "10px", backgroundColor: "#f8faff" },
});

interface DevStateControlProps {
  value: DemoState;
  onChange: (value: DemoState) => void;
}

export function DevStateControl({ value, onChange }: DevStateControlProps) {
  const styles = useStyles();
  if (!import.meta.env.DEV) return null;
  return (
    <section className={styles.wrapper} aria-label="Development state controls">
      <Text weight="semibold" size={200}>Preview state</Text>
      {options.map((option) => (
        <Button
          key={option}
          size="small"
          appearance={value === option ? "primary" : "secondary"}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option[0].toUpperCase() + option.slice(1)}
        </Button>
      ))}
    </section>
  );
}
