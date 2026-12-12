import unittest

from src.services.feature_extractor import UrlFeatureExtractor


class UrlFeatureExtractorTests(unittest.TestCase):
    def test_extracts_lexical_host_and_path_signals_from_raw_url(self):
        features = UrlFeatureExtractor().extract(
            "https://xn--paypa1.example/login?next=%2Faccount"
        )

        self.assertTrue(features.host_based["has_punycode"])
        self.assertEqual(features.content_based["path_segments"], ["login"])
        self.assertTrue(features.content_based["has_redirect_parameter"])
        self.assertIn("account", features.content_based["suspicious_terms"])
        self.assertTrue(features.lexical["encoded_character_present"])

    def test_malformed_raw_text_still_produces_lexical_features(self):
        features = UrlFeatureExtractor().extract("not a url @ 123")

        self.assertEqual(features.lexical["url_length"], len("not a url @ 123"))
        self.assertTrue(features.lexical["has_at_symbol"])
        self.assertEqual(features.host_based["hostname"], "123")
        self.assertEqual(features.content_based["path_segments"], [])


if __name__ == "__main__":
    unittest.main()
