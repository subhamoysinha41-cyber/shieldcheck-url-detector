export type Verdict = "Critical" | "High" | "Medium" | "Low";

export interface AnalysisFinding {
  title: string;
  detail: string;
  weight?: number;
}

export interface FeatureSignals {
  lexical: Record<string, string | number | boolean | string[]>;
  host_based: Record<string, string | number | boolean | string[]>;
  content_based: Record<string, string | number | boolean | string[]>;
}

export interface MLPrediction {
  label: "suspicious" | "likely_benign" | "not_run";
  suspiciousProbability: number;
  topSignals: string[];
  modelVersion: string;
  trainingData: string;
}

export interface AnalysisResult {
  url: string;
  verdict: Verdict;
  score: number;
  summary: string;
  findings: AnalysisFinding[];
  providerStatus: "available" | "degraded";
  features: FeatureSignals;
  mlPrediction: MLPrediction;
  analysisMode: "demo" | "online" | "on-device";
}

interface ApiAnalysisResponse {
  url: string;
  verdict: Verdict;
  score: number;
  findings: Array<{ code: string; message: string; weight: number }>;
  providerStatus: "operational" | "degraded" | "disabled";
  features: FeatureSignals;
  mlPrediction: MLPrediction;
}

export type ServiceState = "Operational" | "Degraded" | "Unavailable";

export interface ServiceHealth {
  name: string;
  state: ServiceState;
  detail: string;
}

export interface HealthResult {
  status: "Operational" | "Degraded";
  services: ServiceHealth[];
}

interface ApiHealthResponse {
  status: "operational" | "degraded";
  services: {
    urlAnalysisApi: { state: "operational" | "degraded" | "disabled"; detail: string };
    reputationProvider: { state: "operational" | "degraded" | "disabled"; detail: string };
  };
}

const sampleAnalyses: Record<string, AnalysisResult> = {
  "https://paypa1-support.example/login": {
    url: "https://paypa1-support.example/login",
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
      lexical: { url_length: 36, digit_count: 1, has_at_symbol: false, encoded_character_present: false },
      host_based: { hostname: "paypa1-support.example", is_ip_address: false, subdomain_count: 0, has_punycode: false },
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
  },
  "https://secure-example.com/account/sign-in": {
    url: "https://secure-example.com/account/sign-in",
    verdict: "Low",
    score: 18,
    summary: "No strong risk indicators were found in this test URL.",
    findings: [
      { title: "HTTPS present", detail: "Connection uses encrypted HTTPS." },
      { title: "Known test domain", detail: "This sample domain is reserved for documentation." },
    ],
    providerStatus: "available",
    features: {
      lexical: { url_length: 42, digit_count: 0, has_at_symbol: false, encoded_character_present: false },
      host_based: { hostname: "secure-example.com", is_ip_address: false, subdomain_count: 0, has_punycode: false },
      content_based: { path_segments: ["account", "sign-in"], query_parameter_names: [], suspicious_terms: ["account", "signin"], has_redirect_parameter: false },
    },
    mlPrediction: {
      label: "suspicious",
      suspiciousProbability: 0.6046,
      topSignals: ["secure", "account"],
      modelVersion: "naive-bayes-url-demo-v1",
      trainingData: "Synthetic hackathon corpus (92 labeled URLs)",
    },
    analysisMode: "demo",
  },
  "http://10.20.30.40/verify": {
    url: "http://10.20.30.40/verify",
    verdict: "High",
    score: 81,
    summary: "Several destination signals make this URL risky. Avoid submitting sensitive information.",
    findings: [
      { title: "Plain HTTP", detail: "The connection is not encrypted.", weight: 20 },
      { title: "IP-literal host", detail: "The destination uses an IP address instead of a domain.", weight: 35 },
    ],
    providerStatus: "degraded",
    features: {
      lexical: { url_length: 25, digit_count: 8, has_at_symbol: false, encoded_character_present: false },
      host_based: { hostname: "10.20.30.40", is_ip_address: true, subdomain_count: 0, has_punycode: false },
      content_based: { path_segments: ["verify"], query_parameter_names: [], suspicious_terms: ["verify"], has_redirect_parameter: false },
    },
    mlPrediction: {
      label: "suspicious",
      suspiciousProbability: 0.5599,
      topSignals: ["verify"],
      modelVersion: "naive-bayes-url-demo-v1",
      trainingData: "Synthetic hackathon corpus (92 labeled URLs)",
    },
    analysisMode: "demo",
  },
};

function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!configured || configured.startsWith("/")) return configured ?? "";

  const baseUrl = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`;
  return baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
}

export async function analyzeUrl(url: string): Promise<AnalysisResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (apiBaseUrl) {
    try {
      const response = await fetch(`${apiBaseUrl}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (response.status >= 500) return analyzeUrlLocally(url);
      if (!response.ok) throw new Error(`URL analysis API returned ${response.status}`);
      const result = await response.json() as ApiAnalysisResponse;
      return {
        url: result.url,
        verdict: result.verdict,
        score: result.score,
        summary: result.mlPrediction.label === "suspicious"
          ? "The experimental ML model found suspicious URL patterns. Review the evidence before deciding."
          : "Review the URL structure and ML signals; this experimental model cannot guarantee a URL is safe.",
        findings: result.findings.map((finding) => ({
          title: finding.code.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
          detail: finding.message,
          weight: finding.weight,
        })),
        providerStatus: result.providerStatus === "operational" ? "available" : "degraded",
        features: result.features,
        mlPrediction: result.mlPrediction,
        analysisMode: "online",
      };
    } catch (error) {
      if (error instanceof TypeError || !navigator.onLine) return analyzeUrlLocally(url);
      throw error;
    }
  }

  const normalized = url.trim().replace(/\/$/, "");
  const sample = sampleAnalyses[normalized];
  if (sample) return sample;
  return analyzeUrlLocally(url);
}

function analyzeUrlLocally(rawUrl: string): AnalysisResult {
  const value = rawUrl.trim();
  const address = value.includes("://") ? value : `https://${value}`;
  let parsed: URL;
  try {
    parsed = new URL(address);
  } catch {
    throw new Error("Enter a complete web address, such as https://example.com.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only HTTP and HTTPS web addresses can be checked.");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  const hostLabels = hostname.split(".").filter(Boolean);
  const queryNames = Array.from(parsed.searchParams.keys()).map((name) => name.toLowerCase());
  const pathAndQuery = `${parsed.pathname}?${parsed.search}`.toLowerCase();
  const suspiciousTerms = ["account", "confirm", "login", "password", "secure", "signin", "verify"]
    .filter((term) => pathAndQuery.includes(term));
  const isIpAddress = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)
    || (parsed.hostname.startsWith("[") && parsed.hostname.endsWith("]"));
  const hasPunycode = hostLabels.some((label) => label.startsWith("xn--"));
  const findings: AnalysisFinding[] = [];
  let score = 0;

  function addFinding(title: string, detail: string, weight: number) {
    findings.push({ title, detail, weight });
    score += weight;
  }

  if (parsed.protocol === "http:") {
    addFinding("Unencrypted connection", "This address uses HTTP rather than HTTPS.", 20);
  }
  if (isIpAddress) {
    addFinding("IP-address destination", "The host is an IP address instead of a recognizable domain.", 35);
  }
  if (parsed.username || parsed.password || value.includes("@")) {
    addFinding("URL contains an @ sign", "An @ sign can disguise the destination shown before it.", 30);
  }
  if (hasPunycode) {
    addFinding("Encoded domain name", "The hostname contains an internationalized punycode label.", 25);
  }
  if (hostLabels.length > 4) {
    addFinding("Many domain labels", "Several subdomains can make the actual destination harder to recognize.", 10);
  }
  if (suspiciousTerms.length > 0) {
    addFinding(
      "Sensitive-action wording",
      `The path or query contains: ${suspiciousTerms.join(", ")}. These words are not proof of a threat.`,
      Math.min(15, suspiciousTerms.length * 5),
    );
  }
  if (value.length > 180) {
    addFinding("Unusually long address", "Long URLs can conceal the destination or contain complex redirects.", 10);
  }

  const normalized = parsed.href;
  const riskScore = Math.min(100, score);
  const verdict: Verdict = riskScore >= 80
    ? "Critical"
    : riskScore >= 60
      ? "High"
      : riskScore >= 35
        ? "Medium"
        : "Low";

  return {
    url: normalized,
    verdict,
    score: riskScore,
    summary: "On-device URL structure checks are complete. No destination lookup or reputation service is available in this mode.",
    findings: findings.length > 0
      ? findings
      : [{ title: "No obvious structure risks", detail: "Local checks found no common high-risk URL patterns. This does not verify that the destination is safe." }],
    providerStatus: "degraded",
    features: {
      lexical: {
        url_length: value.length,
        digit_count: (value.match(/\d/g) ?? []).length,
        special_character_count: Array.from(value).filter((character) => !/[a-z0-9]/i.test(character)).length,
        has_at_symbol: value.includes("@"),
        has_fragment: Boolean(parsed.hash),
        encoded_character_present: /%[0-9a-f]{2}/i.test(value),
      },
      host_based: {
        hostname,
        is_ip_address: isIpAddress,
        host_label_count: hostLabels.length,
        subdomain_count: isIpAddress ? 0 : Math.max(0, hostLabels.length - 2),
        has_punycode: hasPunycode,
        port: Number(parsed.port) || 0,
      },
      content_based: {
        path_segments: parsed.pathname.split("/").filter(Boolean),
        query_parameter_names: queryNames,
        suspicious_terms: suspiciousTerms,
        has_redirect_parameter: queryNames.some((name) => ["continue", "next", "redirect", "return", "returnurl", "url"].includes(name)),
      },
    },
    mlPrediction: {
      label: "not_run",
      suspiciousProbability: 0,
      topSignals: [],
      modelVersion: "on-device-heuristics-v1",
      trainingData: "Rule-based checks; no network or Python model required",
    },
    analysisMode: "on-device",
  };
}

export async function getHealth(): Promise<HealthResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl || !navigator.onLine) return getOnDeviceHealth();

  try {
    const response = await fetch(`${apiBaseUrl}/health`);
    const result = await response.json() as ApiHealthResponse;
    return {
      status: result.status === "operational" ? "Operational" : "Degraded",
      services: [
        {
          name: "On-device URL checks",
          state: "Operational",
          detail: "URL structure checks run in your browser without opening the destination.",
        },
        {
          name: "URL Analysis API",
          state: result.services.urlAnalysisApi.state === "operational" ? "Operational" : "Unavailable",
          detail: result.services.urlAnalysisApi.detail,
        },
        {
          name: "Reputation provider",
          state: result.services.reputationProvider.state === "operational" ? "Operational" : "Unavailable",
          detail: result.services.reputationProvider.detail,
        },
      ],
    };
  } catch (error) {
    if (error instanceof TypeError || !navigator.onLine) return getOnDeviceHealth();
    throw error;
  }
}

function getOnDeviceHealth(): HealthResult {
  const onlineDetail = navigator.onLine
    ? "API is not configured; on-device checks remain available."
    : "No network connection; on-device checks remain available.";
  return {
    status: "Degraded",
    services: [
      {
        name: "On-device URL checks",
        state: "Operational",
        detail: "URL structure checks run in your browser without opening the destination.",
      },
      { name: "URL Analysis API", state: "Unavailable", detail: onlineDetail },
      { name: "Reputation provider", state: "Unavailable", detail: "External reputation lookups are unavailable in on-device mode." },
    ],
  };
}
