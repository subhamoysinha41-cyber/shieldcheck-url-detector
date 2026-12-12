import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  makeStyles,
  Spinner,
  Text,
  Title2,
  Title3,
} from "@fluentui/react-components";
import {
  CheckmarkCircleRegular,
  GlobeRegular,
  SearchRegular,
  ShieldErrorRegular,
  ShieldTaskRegular,
} from "@fluentui/react-icons";
import { analyzeUrl, type AnalysisResult, type Verdict } from "../api/client";
import { DevStateControl, type DemoState } from "../components/DevStateControl";
import { PageIntro } from "../components/PageIntro";

const initialUrl = "https://paypa1-support.example/login";

const useStyles = makeStyles({
  stack: {
    display: "flex", flexDirection: "column", gap: "20px",
    "@media (max-width: 600px)": { gap: "16px" },
  },
  card: {
    borderRadius: "12px", boxShadow: "0 1px 3px rgba(15,23,42,.06)",
    "@media (max-width: 600px)": { minWidth: "0" },
  },
  form: {
    display: "flex", alignItems: "end", gap: "12px",
    "@media (max-width: 760px)": { alignItems: "stretch", flexDirection: "column" },
    "@media (max-width: 600px)": { gap: "10px" },
  },
  actions: {
    display: "flex", flexShrink: 0, gap: "8px",
    "@media (max-width: 600px)": {
      width: "100%",
      "& > button": { flex: "1 1 0" },
    },
  },
  field: { flex: 1, minWidth: "0" },
  split: {
    display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(270px, .8fr)", gap: "20px", alignItems: "start",
    "@media (max-width: 760px)": { gridTemplateColumns: "1fr" },
  },
  sideStack: { display: "flex", flexDirection: "column", gap: "20px" },
  sectionTitle: { display: "flex", alignItems: "center", gap: "9px" },
  resultUrl: {
    overflowWrap: "anywhere", margin: "5px 0 16px",
    "@media (max-width: 600px)": { wordBreak: "break-word" },
  },
  score: { display: "flex", alignItems: "baseline", gap: "8px", margin: "8px 0" },
  scoreNumber: {
    fontSize: "42px", fontWeight: 700, lineHeight: 1,
    "@media (max-width: 600px)": { fontSize: "38px" },
  },
  summary: { display: "block", margin: "12px 0 20px", lineHeight: 1.6 },
  finding: {
    display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px",
    padding: "13px 0", borderTop: "1px solid #e6ebf2",
    "@media (max-width: 600px)": { alignItems: "flex-start", gap: "8px" },
  },
  findingTitle: { display: "block", fontWeight: 600 },
  detail: { display: "block", marginTop: "2px", color: "#667085", fontSize: "13px" },
  actionText: { display: "block", margin: "14px 0", lineHeight: 1.6 },
  statePanel: {
    minHeight: "180px", display: "grid", placeItems: "center", textAlign: "center", padding: "28px",
    "@media (max-width: 600px)": { padding: "20px 16px" },
  },
  error: { color: "#991b1b", backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", padding: "16px" },
  muted: { color: "#667085" },
  provider: { display: "flex", alignItems: "center", gap: "8px", marginTop: "12px" },
  offlineNote: { display: "block", marginTop: "12px", color: "#667085", lineHeight: 1.5 },
  pasteMessage: { display: "block", marginTop: "8px", color: "#475467" },
  resultBadges: { display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "6px" },
});

function badgeColor(verdict: Verdict): "danger" | "warning" | "success" {
  if (verdict === "Critical") return "danger";
  if (verdict === "High" || verdict === "Medium") return "warning";
  return "success";
}

export function AnalyzerPage() {
  const styles = useStyles();
  const [url, setUrl] = useState(initialUrl);
  const [pasteMessage, setPasteMessage] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>({
    url: initialUrl,
    verdict: "Critical",
    score: 96,
    summary: "Multiple high-confidence signals indicate a phishing attempt. Do not enter credentials on this page.",
    findings: [
      { title: "Brand impersonation", detail: "Domain resembles the trusted brand PayPal.", weight: 45 },
      { title: "1-letter domain substitution", detail: "paypa1 resembles paypal." },
      { title: "Suspicious login path", detail: "The /login path commonly targets account credentials." },
    ],
    providerStatus: "degraded",
    features: {
      lexical: { url_length: initialUrl.length, digit_count: 1, special_character_count: 7, has_at_symbol: false, has_fragment: false, encoded_character_present: false },
      host_based: { hostname: "paypa1-support.example", is_ip_address: false, host_label_count: 2, subdomain_count: 0, has_punycode: false, port: 0 },
      content_based: { path_segments: ["login"], query_parameter_names: [], suspicious_terms: ["login"], has_redirect_parameter: false },
    },
    mlPrediction: {
      label: "suspicious",
      suspiciousProbability: 0.85,
      topSignals: ["paypa1", "support", "login"],
      modelVersion: "naive-bayes-url-demo-v1",
      trainingData: "Synthetic hackathon corpus (92 labeled URLs)",
    },
    analysisMode: "demo",
  });
  const [viewState, setViewState] = useState<DemoState>("data");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!url.trim()) return;
    setViewState("loading");
    try {
      setResult(await analyzeUrl(url));
      setViewState("data");
    } catch {
      setViewState("error");
    }
  }

  async function handlePaste() {
    if (!navigator.clipboard?.readText) {
      setPasteMessage("Clipboard access is unavailable. Paste directly into the URL field.");
      return;
    }

    try {
      const clipboardText = (await navigator.clipboard.readText()).trim();
      if (!clipboardText) {
        setPasteMessage("Your clipboard is empty. Copy a link first.");
        return;
      }
      setUrl(clipboardText);
      setPasteMessage("Link pasted. Tap Analyze URL when ready.");
    } catch {
      setPasteMessage("Clipboard permission was denied. Paste directly into the URL field.");
    }
  }

  return (
    <div className={styles.stack}>
      <PageIntro
        eyebrow="Private URL protection"
        title="Check a link before you open it"
        copy="Paste a link to spot warning signs. We never visit the destination."
      />
      <Card className={styles.card}>
        <CardHeader header={<Title3 className={styles.sectionTitle}><SearchRegular /> Analyze a URL</Title3>} />
        <form className={styles.form} onSubmit={handleSubmit}>
          <Field className={styles.field} label="URL to inspect" hint="We analyze the address as text and never open the destination.">
            <Input
              type="url"
              value={url}
              onChange={(_, data) => {
                setUrl(data.value);
                setPasteMessage("");
              }}
              placeholder="https://example.com/account"
              aria-label="URL to inspect"
              autoComplete="url"
              autoCapitalize="none"
              autoCorrect="off"
              inputMode="url"
              spellCheck={false}
              required
            />
          </Field>
          <div className={styles.actions}>
            <Button type="button" appearance="secondary" onClick={handlePaste}>Paste link</Button>
            <Button type="submit" appearance="primary" icon={<SearchRegular />} disabled={viewState === "loading"}>
              Analyze URL
            </Button>
          </div>
        </form>
        {pasteMessage && <Text className={styles.pasteMessage} role="status" aria-live="polite">{pasteMessage}</Text>}
        <Text className={styles.offlineNote} size={200} block>
          Offline checks are available after your first visit.
        </Text>
      </Card>
      <DevStateControl value={viewState} onChange={setViewState} />
      {viewState === "loading" ? (
        <Card className={styles.card}><div className={styles.statePanel}><Spinner label="Checking URL signals…" /></div></Card>
      ) : viewState === "error" ? (
        <div className={styles.error} role="alert">
          <Text weight="semibold">Analysis could not be completed.</Text>
          <Text block>Try again. Local URL analysis remains available when the reputation provider is unavailable.</Text>
        </div>
      ) : viewState === "empty" ? (
        <Card className={styles.card}>
          <div className={styles.statePanel}>
            <div><GlobeRegular fontSize={28} /><Title2>No analysis yet</Title2><Text className={styles.muted}>Submit a URL to see its verdict and supporting evidence.</Text></div>
          </div>
        </Card>
      ) : result ? (
        <div className={styles.split}>
          <Card className={styles.card}>
            <CardHeader
              header={<Title3 className={styles.sectionTitle}><ShieldErrorRegular /> Analysis verdict</Title3>}
              action={
                <div className={styles.resultBadges}>
                  <Badge
                    appearance="tint"
                    color={result.analysisMode === "online" ? "success" : result.analysisMode === "on-device" ? "warning" : "informative"}
                  >
                    {result.analysisMode === "online" ? "API analysis" : result.analysisMode === "on-device" ? "On-device" : "Demo"}
                  </Badge>
                  <Badge appearance="tint" color={badgeColor(result.verdict)}>{result.verdict}</Badge>
                </div>
              }
            />
            <div className="card-body">
              <Text className={styles.muted}>Analyzed URL</Text>
              <Text className={styles.resultUrl} weight="semibold" block>{result.url}</Text>
              <div className={styles.score}><span className={styles.scoreNumber}>{result.score}</span><Text className={styles.muted}>/ 100 risk score</Text></div>
              <Text className={styles.summary}>{result.summary}</Text>
              <Title3>Detection findings</Title3>
              <div aria-label="URL risk findings">
                {result.findings.map((finding) => (
                  <div className={styles.finding} key={finding.title}>
                    <div><Text className={styles.findingTitle}>{finding.title}</Text><Text className={styles.detail}>{finding.detail}</Text></div>
                    {finding.weight !== undefined && <Badge appearance="tint" color={result.verdict === "Critical" ? "danger" : "warning"}>+{finding.weight}</Badge>}
                    {finding.weight === undefined && <Badge appearance="tint" color="informative">Detected</Badge>}
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <aside className={styles.sideStack} aria-label="Recommended actions and reputation context">
            <Card className={styles.card}>
              <CardHeader header={<Title3 className={styles.sectionTitle}><ShieldTaskRegular /> Recommended action</Title3>} />
              <div className="card-body">
                <Text className={styles.actionText}>Do not open <strong>{safeHostname(result.url)}</strong> or enter account details. Verify any payment request through the official service website.</Text>
              </div>
            </Card>
            <Card className={styles.card}>
              <CardHeader
                header={<Title3 className={styles.sectionTitle}><GlobeRegular /> Reputation context</Title3>}
                action={<Badge appearance="tint" color={result.providerStatus === "available" ? "success" : "warning"}>{result.providerStatus === "available" ? "Available" : "Degraded"}</Badge>}
              />
              <div className="card-body">
                <Text className={styles.muted} block>
                  {result.providerStatus === "available" ? "No external reputation alerts for this domain." : "Optional provider unavailable; local URL checks remain active."}
                </Text>
                <div className={styles.provider}><CheckmarkCircleRegular /><Text size={200}>Local structure analysis complete</Text></div>
              </div>
            </Card>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function safeHostname(address: string): string {
  try {
    return new URL(address).hostname;
  } catch {
    return address;
  }
}
