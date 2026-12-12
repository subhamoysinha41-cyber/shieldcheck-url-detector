import json
import unittest
from unittest.mock import Mock

import azure.functions as func

from src.functions.features import extract_features


class FeaturesRouteTests(unittest.TestCase):
    def test_extracts_features_from_raw_url_text(self):
        request = Mock(spec=func.HttpRequest)
        request.get_json.return_value = {"url": "malformed @ address/login?next=%2F"}

        response = extract_features(request)
        body = json.loads(response.get_body())

        self.assertEqual(response.status_code, 200)
        self.assertIn("lexical", body)
        self.assertIn("host_based", body)
        self.assertIn("content_based", body)
        self.assertTrue(body["lexical"]["has_at_symbol"])

    def test_requires_string_url_field(self):
        request = Mock(spec=func.HttpRequest)
        request.get_json.return_value = {"url": ["not", "a", "string"]}

        response = extract_features(request)

        self.assertEqual(response.status_code, 422)
        self.assertEqual(json.loads(response.get_body())["error"]["code"], "VALIDATION_ERROR")


if __name__ == "__main__":
    unittest.main()
