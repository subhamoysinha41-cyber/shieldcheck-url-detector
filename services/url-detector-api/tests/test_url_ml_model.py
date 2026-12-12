import unittest

from src.services.url_ml_model import UrlMlModel


class UrlMlModelTests(unittest.TestCase):
    def setUp(self):
        self.model = UrlMlModel()

    def test_suspicious_url_returns_probability_and_explanation(self):
        result = self.model.predict("https://paypal-account-check.example/verify?next=login")

        self.assertEqual(result.label, "suspicious")
        self.assertGreater(result.suspiciousProbability, 0.5)
        self.assertTrue(result.topSignals)
        self.assertIn("Synthetic hackathon corpus", result.trainingData)

    def test_benign_documentation_url_scores_below_suspicious_threshold(self):
        result = self.model.predict("https://manuals.example.edu/reference/arrays")

        self.assertEqual(result.label, "likely_benign")
        self.assertLess(result.suspiciousProbability, 0.5)

    def test_empty_raw_text_returns_a_bounded_prior(self):
        result = self.model.predict("")

        self.assertGreaterEqual(result.suspiciousProbability, 0)
        self.assertLessEqual(result.suspiciousProbability, 1)


if __name__ == "__main__":
    unittest.main()
