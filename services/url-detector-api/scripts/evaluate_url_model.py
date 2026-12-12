import csv
import json
import random
import tempfile
from pathlib import Path

from src.services.url_ml_model import TRAINING_DATA_PATH, UrlMlModel


def main() -> None:
    with TRAINING_DATA_PATH.open(encoding="utf-8", newline="") as source:
        rows_by_label: dict[str, list[dict[str, str]]] = {"benign": [], "suspicious": []}
        for row in csv.DictReader(source):
            rows_by_label[row["label"]].append(row)

    randomizer = random.Random(42)
    training_rows: list[dict[str, str]] = []
    test_rows: list[dict[str, str]] = []
    for rows in rows_by_label.values():
        randomizer.shuffle(rows)
        test_size = max(1, len(rows) // 5)
        test_rows.extend(rows[:test_size])
        training_rows.extend(rows[test_size:])

    with tempfile.TemporaryDirectory() as directory:
        training_path = Path(directory) / "training.csv"
        with training_path.open("w", encoding="utf-8", newline="") as target:
            writer = csv.DictWriter(target, fieldnames=["label", "url"])
            writer.writeheader()
            writer.writerows(training_rows)

        model = UrlMlModel(training_path)
        true_positive = false_positive = true_negative = false_negative = 0
        for row in test_rows:
            predicted_suspicious = model.predict(row["url"]).label == "suspicious"
            actual_suspicious = row["label"] == "suspicious"
            if predicted_suspicious and actual_suspicious:
                true_positive += 1
            elif predicted_suspicious:
                false_positive += 1
            elif actual_suspicious:
                false_negative += 1
            else:
                true_negative += 1

    precision = true_positive / max(1, true_positive + false_positive)
    recall = true_positive / max(1, true_positive + false_negative)
    accuracy = (true_positive + true_negative) / len(test_rows)
    f1 = 2 * precision * recall / max(1e-12, precision + recall)
    print(json.dumps({
        "evaluation": "deterministic stratified 80/20 holdout (seed 42)",
        "trainingRows": len(training_rows),
        "testRows": len(test_rows),
        "accuracy": round(accuracy, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "confusionMatrix": {
            "truePositive": true_positive,
            "falsePositive": false_positive,
            "trueNegative": true_negative,
            "falseNegative": false_negative,
        },
        "warning": "Metrics are from a synthetic hackathon corpus and do not estimate real-world performance.",
    }, indent=2))


if __name__ == "__main__":
    main()
