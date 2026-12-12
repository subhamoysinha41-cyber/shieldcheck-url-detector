import { makeStyles, Text } from "@fluentui/react-components";

const useStyles = makeStyles({
  intro: {
    marginBottom: "24px", padding: "30px", borderRadius: "14px", color: "white",
    background: "linear-gradient(125deg, #155EEF, #0E7490)", boxShadow: "0 6px 18px rgba(15, 23, 42, .12)",
    "@media (max-width: 600px)": { marginBottom: "16px", padding: "20px 18px" },
  },
  eyebrow: { display: "block", marginBottom: "8px", color: "rgba(255,255,255,.82)", textTransform: "uppercase", letterSpacing: ".1em", fontSize: "11px", fontWeight: 700 },
  title: {
    color: "white", marginTop: "0", marginBottom: "10px", fontSize: "30px", lineHeight: 1.15,
    "@media (max-width: 600px)": { marginBottom: "8px", fontSize: "26px", lineHeight: 1.2 },
  },
  copy: { display: "block", maxWidth: "680px", color: "rgba(255,255,255,.9)", lineHeight: 1.55, fontSize: "14px" },
});

interface PageIntroProps {
  eyebrow: string;
  title: string;
  copy: string;
}

export function PageIntro({ eyebrow, title, copy }: PageIntroProps) {
  const styles = useStyles();
  return (
    <section className={styles.intro}>
      <Text className={styles.eyebrow}>{eyebrow}</Text>
      <h1 className={styles.title}>{title}</h1>
      <Text className={styles.copy}>{copy}</Text>
    </section>
  );
}
