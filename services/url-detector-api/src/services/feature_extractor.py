import ipaddress
import re
from urllib.parse import parse_qsl, urlsplit

from src.models.analysis import FeatureSignals


SUSPICIOUS_TERMS = (
    "account",
    "confirm",
    "login",
    "password",
    "secure",
    "signin",
    "verify",
)
REDIRECT_PARAMETERS = {"continue", "next", "redirect", "return", "returnurl", "url"}


class UrlFeatureExtractor:
    """Extract URL-string signals only; never fetch the submitted destination."""

    def extract(self, raw_url: str) -> FeatureSignals:
        value = raw_url.strip()
        candidate = value if "://" in value else f"//{value}"
        try:
            parsed = urlsplit(candidate)
            hostname = (parsed.hostname or "").strip().lower().rstrip(".")
            try:
                port = parsed.port
            except ValueError:
                port = None
        except ValueError:
            parsed = urlsplit("")
            hostname = ""
            port = None

        try:
            ipaddress.ip_address(hostname)
            is_ip_address = True
        except ValueError:
            is_ip_address = False

        host_labels = [label for label in hostname.split(".") if label]
        query_pairs = parse_qsl(parsed.query, keep_blank_values=True)
        path_and_query = f"{parsed.path}?{parsed.query}".lower()
        suspicious_terms = [term for term in SUSPICIOUS_TERMS if term in path_and_query]
        query_names = [name.lower() for name, _ in query_pairs]

        return FeatureSignals(
            lexical={
                "url_length": len(value),
                "digit_count": sum(character.isdigit() for character in value),
                "special_character_count": sum(not character.isalnum() for character in value),
                "has_at_symbol": "@" in value,
                "has_fragment": bool(parsed.fragment),
                "encoded_character_present": bool(re.search(r"%[0-9a-fA-F]{2}", value)),
            },
            host_based={
                "hostname": hostname,
                "is_ip_address": is_ip_address,
                "host_label_count": len(host_labels),
                "subdomain_count": max(0, len(host_labels) - 2) if not is_ip_address else 0,
                "has_punycode": any(label.startswith("xn--") for label in host_labels),
                "port": port or 0,
            },
            content_based={
                "path_segments": [segment for segment in parsed.path.split("/") if segment],
                "query_parameter_names": query_names,
                "suspicious_terms": suspicious_terms,
                "has_redirect_parameter": any(name in REDIRECT_PARAMETERS for name in query_names),
            },
        )
