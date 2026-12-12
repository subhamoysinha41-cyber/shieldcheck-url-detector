import ipaddress
from urllib.parse import urlsplit

from src.models.analysis import AnalyzeRequest, AnalysisResponse, Finding
from src.services.feature_extractor import UrlFeatureExtractor
from src.services.reputation_provider import ReputationProvider
from src.services.url_ml_model import get_url_ml_model


SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "buff.ly",
}
TRUSTED_BRANDS = ("paypal", "google", "microsoft", "apple", "amazon", "bank")


def normalize_confusables(label: str) -> str:
    return label.translate(str.maketrans({"0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t"}))


def resembles_brand(hostname: str, brand: str) -> bool:
    labels = [label for label in hostname.split(".") if label]
    if not labels:
        return False
    label = labels[0].lower()
    if label == brand:
        return False
    normalized_label = normalize_confusables(label)
    if brand in label or brand in normalized_label:
        return True
    if len(label) == len(brand):
        differences = sum(a != b for a, b in zip(label, brand))
        return differences == 1
    return False


class UrlAnalyzer:
    def __init__(self, reputation_provider: ReputationProvider | None = None):
        self.reputation_provider = reputation_provider or ReputationProvider()
        self.feature_extractor = UrlFeatureExtractor()
        self.ml_model = get_url_ml_model()

    def analyze(self, raw_url: str) -> AnalysisResponse:
        request = AnalyzeRequest.model_validate({"url": raw_url})
        normalized = str(request.url)
        parsed = urlsplit(normalized)
        hostname = (parsed.hostname or "").lower().rstrip(".")
        findings: list[Finding] = []
        features = self.feature_extractor.extract(normalized)
        ml_prediction = self.ml_model.predict(normalized)

        if parsed.scheme == "http":
            findings.append(Finding(code="PLAIN_HTTP", message="Connection is not encrypted", weight=20))

        try:
            ipaddress.ip_address(hostname)
            findings.append(Finding(code="IP_LITERAL", message="Host is an IP address instead of DNS", weight=35))
        except ValueError:
            pass

        if hostname in SHORTENERS:
            findings.append(Finding(code="URL_SHORTENER", message="Destination cannot be verified locally", weight=15))

        if parsed.port is not None and parsed.port not in {80, 443}:
            findings.append(Finding(code="UNUSUAL_PORT", message=f"Unusual port detected: {parsed.port}", weight=10))

        lowered = normalized.lower()
        if "%" in lowered:
            findings.append(Finding(code="ENCODING_ANOMALY", message="URL contains encoded characters", weight=10))

        suspicious_tokens = ("login", "verify", "signin", "sign-in", "account", "password", "secure")
        if any(token in lowered for token in suspicious_tokens):
            findings.append(Finding(code="CREDENTIALS_PATH", message="URL contains credential-related wording", weight=10))

        for brand in TRUSTED_BRANDS:
            if resembles_brand(hostname, brand):
                findings.append(Finding(
                    code="BRAND_IMPERSONATION",
                    message=f"Hostname may impersonate {brand}",
                    weight=45,
                ))
                label = hostname.split(".", 1)[0].lower()
                normalized_label = normalize_confusables(label)
                if brand in normalized_label and brand not in label:
                    findings.append(Finding(
                        code="CONFUSABLE_BRAND_CHARACTER",
                        message=f"Hostname uses a lookalike character in {brand}",
                        weight=25,
                    ))
                break

        reputation = self.reputation_provider.lookup(normalized)
        if reputation.status == "operational" and reputation.score >= 70:
            findings.append(Finding(
                code="REPUTATION_RISK",
                message=reputation.detail,
                weight=min(30, reputation.score // 3),
            ))

        score = min(100, sum(finding.weight for finding in findings))
        verdict = self._verdict(score)
        return AnalysisResponse(
            url=normalized,
            verdict=verdict,
            score=score,
            findings=findings,
            providerStatus=reputation.status,
            features=features,
            mlPrediction=ml_prediction,
        )

    @staticmethod
    def _verdict(score: int) -> str:
        if score >= 80:
            return "Critical"
        if score >= 60:
            return "High"
        if score >= 30:
            return "Medium"
        return "Low"
