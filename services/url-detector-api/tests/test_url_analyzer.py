import unittest
from unittest.mock import Mock

from src.services.reputation_provider import ReputationResult
from src.services.url_analyzer import UrlAnalyzer


class UrlAnalyzerTests(unittest.TestCase):
    def test_ip_url_is_high_risk(self):
        provider = Mock()
        provider.lookup.return_value = ReputationResult("disabled", 0, "disabled")

        result = UrlAnalyzer(provider).analyze("http://10.20.30.40/verify")

        self.assertGreaterEqual(result.score, 60)
        self.assertIn("IP_LITERAL", {finding.code for finding in result.findings})

    def test_https_test_domain_is_low_risk(self):
        provider = Mock()
        provider.lookup.return_value = ReputationResult("disabled", 0, "disabled")

        result = UrlAnalyzer(provider).analyze("https://secure-example.com/account/sign-in")

        self.assertLess(result.score, 60)
        self.assertEqual(result.providerStatus, "disabled")

    def test_provider_failure_degrades_without_failing_analysis(self):
        provider = Mock()
        provider.lookup.return_value = ReputationResult("degraded", 0, "provider unavailable")

        result = UrlAnalyzer(provider).analyze("https://example.com")

        self.assertEqual(result.verdict, "Low")
        self.assertEqual(result.providerStatus, "degraded")
        self.assertIn(result.mlPrediction.label, {"suspicious", "likely_benign"})
        self.assertEqual(result.mlPrediction.modelVersion, "naive-bayes-url-demo-v1")

    def test_brand_lookalike_is_critical(self):
        provider = Mock()
        provider.lookup.return_value = ReputationResult("disabled", 0, "disabled")

        result = UrlAnalyzer(provider).analyze("https://paypa1-support.example/login")

        self.assertIn("BRAND_IMPERSONATION", {finding.code for finding in result.findings})
        self.assertGreaterEqual(result.score, 80)


if __name__ == "__main__":
    unittest.main()
