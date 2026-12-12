import csv
import math
import re
from collections import Counter
from functools import lru_cache
from pathlib import Path

from src.models.analysis import MLPrediction


_TOKEN_PATTERN = re.compile(r"[a-z0-9]+")
TRAINING_DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "url_training_data.csv"
_STOP_TOKENS = {
    "com",
    "edu",
    "example",
    "http",
    "https",
    "net",
    "org",
    "www",
}


def _tokenize(url: str) -> list[str]:
    return [token for token in _TOKEN_PATTERN.findall(url.lower()) if token not in _STOP_TOKENS]


class UrlMlModel:
    """A small explainable multinomial Naive Bayes URL-text baseline."""

    def __init__(self, training_path: Path = TRAINING_DATA_PATH) -> None:
        self._documents: Counter[str] = Counter()
        self._token_counts: dict[str, Counter[str]] = {
            "benign": Counter(),
            "suspicious": Counter(),
        }
        self._total_tokens: Counter[str] = Counter()
        self._vocabulary: set[str] = set()
        self._load_and_train(training_path)

    def _load_and_train(self, training_path: Path) -> None:
        with training_path.open(encoding="utf-8", newline="") as source:
            for row in csv.DictReader(source):
                label = row["label"].strip().lower()
                url = row["url"].strip()
                if label not in self._token_counts or not url:
                    raise ValueError(f"Invalid URL ML training row in {training_path}")
                tokens = _tokenize(url)
                self._documents[label] += 1
                self._token_counts[label].update(tokens)
                self._total_tokens[label] += len(tokens)
                self._vocabulary.update(tokens)

        if not self._documents["benign"] or not self._documents["suspicious"]:
            raise ValueError("URL ML training data must include both labels")

    def predict(self, raw_url: str) -> MLPrediction:
        tokens = _tokenize(raw_url)
        vocabulary_size = max(1, len(self._vocabulary))
        document_count = sum(self._documents.values())
        log_scores: dict[str, float] = {}

        for label in ("benign", "suspicious"):
            log_scores[label] = math.log(self._documents[label] / document_count)
            denominator = self._total_tokens[label] + vocabulary_size
            for token in tokens:
                token_count = self._token_counts[label][token] if token in self._vocabulary else 0
                log_scores[label] += math.log((token_count + 1) / denominator)

        log_odds = log_scores["suspicious"] - log_scores["benign"]
        if log_odds >= 0:
            probability = 1 / (1 + math.exp(-min(log_odds, 60)))
        else:
            odds = math.exp(max(log_odds, -60))
            probability = odds / (1 + odds)

        evidence = self._rank_signals(set(tokens))
        return MLPrediction(
            label="suspicious" if probability >= 0.5 else "likely_benign",
            suspiciousProbability=round(probability, 4),
            topSignals=evidence,
            modelVersion="naive-bayes-url-demo-v1",
            trainingData=f"Synthetic hackathon corpus ({document_count} labeled URLs)",
        )

    def _rank_signals(self, tokens: set[str]) -> list[str]:
        contributions: list[tuple[float, str]] = []
        vocabulary_size = max(1, len(self._vocabulary))
        for token in tokens:
            if token not in self._vocabulary:
                continue
            suspicious_probability = (
                self._token_counts["suspicious"][token] + 1
            ) / (self._total_tokens["suspicious"] + vocabulary_size)
            benign_probability = (
                self._token_counts["benign"][token] + 1
            ) / (self._total_tokens["benign"] + vocabulary_size)
            contribution = math.log(suspicious_probability / benign_probability)
            if contribution > 0:
                contributions.append((contribution, token))
        contributions.sort(reverse=True)
        return [token for _, token in contributions[:3]]


@lru_cache(maxsize=1)
def get_url_ml_model() -> UrlMlModel:
    return UrlMlModel()
