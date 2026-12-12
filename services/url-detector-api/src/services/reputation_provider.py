import json
import os
import urllib.request
from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class ReputationResult:
    status: str
    score: int
    detail: str


class ReputationProvider:
    def __init__(self, endpoint: Optional[str] = None, api_key: Optional[str] = None, timeout: float = 2.0):
        self.endpoint = endpoint if endpoint is not None else os.getenv("REPUTATION_PROVIDER_URL", "").strip()
        self.api_key = api_key if api_key is not None else os.getenv("REPUTATION_PROVIDER_API_KEY", "").strip()
        self.timeout = timeout

    def lookup(self, url: str) -> ReputationResult:
        if not self.endpoint:
            return ReputationResult("disabled", 0, "Optional reputation provider is not configured")

        try:
            payload = json.dumps({"url": url}).encode("utf-8")
            headers = {"Content-Type": "application/json", "Accept": "application/json"}
            if self.api_key:
                headers["Authorization"] = f"Bearer {self.api_key}"
            request = urllib.request.Request(self.endpoint, data=payload, headers=headers, method="POST")
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                body = json.loads(response.read().decode("utf-8"))

            raw_score = body.get("score", 0)
            score = max(0, min(100, int(raw_score)))
            return ReputationResult(
                "operational",
                score,
                body.get("detail", "Reputation provider responded successfully"),
            )
        except Exception as exc:
            return ReputationResult("degraded", 0, f"Reputation provider unavailable: {exc.__class__.__name__}")
