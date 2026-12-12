import {
  Badge,
  Card,
  CardHeader,
  makeStyles,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Title2,
  Title3,
  Button,
} from "@fluentui/react-components";
import { AddRegular, ChartMultipleRegular, CheckmarkCircleRegular } from "@fluentui/react-icons";
import { PageIntro } from "../components/PageIntro";

const rules = [
  { name: "Brand impersonation", signal: "Domain resembles a trusted brand", weight: 45 },
  { name: "IP-literal host", signal: "Host is an IP address instead of DNS", weight: 35 },
  { name: "Plain HTTP", signal: "Credentials page is not encrypted", weight: 20 },
  { name: "URL shortener", signal: "Destination cannot be verified locally", weight: 15 },
];

const useStyles = makeStyles({
  stack: { display: "flex", flexDirection: "column", gap: "20px" },
  card: { borderRadius: "12px", overflowX: "auto" },
  title: { display: "flex", alignItems: "center", gap: "9px" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "12px", padding: "34px", border: "1px dashed #d8e1ec", borderRadius: "12px", backgroundColor: "white" },
  emptyIcon: { display: "grid", placeItems: "center", width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#eff4ff", color: "#155eef" },
  muted: { color: "#667085", maxWidth: "520px" },
});

export function MethodologyPage() {
  const styles = useStyles();
  return (
    <div className={styles.stack}>
      <PageIntro
        eyebrow="Risk scoring"
        title="Detection Method"
        copy="Built-in signals evaluate URL structure and destination traits to identify phishing and malicious links in real time."
      />
      <Card className={styles.card}>
        <CardHeader
          header={<Title3 className={styles.title}><ChartMultipleRegular /> Detection rules</Title3>}
          action={<Badge appearance="tint" color="informative">4 active rules</Badge>}
        />
        <Table aria-label="Detection rule configuration">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Detection signal</TableHeaderCell>
              <TableHeaderCell>Details</TableHeaderCell>
              <TableHeaderCell>Weight</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.name}>
                <TableCell><Text weight="semibold">{rule.name}</Text></TableCell>
                <TableCell>{rule.signal}</TableCell>
                <TableCell><Badge appearance="tint" color={rule.weight >= 35 ? "warning" : "informative"}>+{rule.weight}</Badge></TableCell>
                <TableCell><Badge appearance="tint" color="success" icon={<CheckmarkCircleRegular />}>Active</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <section className={styles.empty} aria-labelledby="custom-rules-title">
        <span className={styles.emptyIcon}><AddRegular fontSize={24} /></span>
        <Title2 id="custom-rules-title">No custom rules yet</Title2>
        <Text className={styles.muted}>Create organization-specific rules to score URLs against your own trusted domains and threat patterns.</Text>
        <Button appearance="primary" icon={<AddRegular />} disabled>Create custom rule</Button>
      </section>
    </div>
  );
}
