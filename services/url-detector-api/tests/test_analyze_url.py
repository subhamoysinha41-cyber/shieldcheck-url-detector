import json
import unittest
from unittest.mock import Mock, patch

import azure.functions as func

from src.functions.analyze_url import analyze_url


class AnalyzeRouteTests(unittest.TestCase):
    def test_invalid_json_is_standard_error(self):
        request = Mock(spec=func.HttpRequest)
        request.get_json.side_effect = ValueError("bad json")

        response = analyze_url(request)

        body = json.loads(response.get_body())
        self.assertEqual(response.status_code, 422)
        self.assertEqual(body["error"]["code"], "INVALID_JSON")

    @patch("src.functions.analyze_url.UrlAnalyzer")
    def test_success_response(self, analyzer_class):
        analyzer = analyzer_class.return_value
        analyzer.analyze.return_value.model_dump_json.return_value = '{"url":"https://example.com","verdict":"Low","score":0,"findings":[],"providerStatus":"disabled"}'

        request = Mock(spec=func.HttpRequest)
        request.get_json.return_value = {"url": "https://example.com"}

        response = analyze_url(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(json.loads(response.get_body())["verdict"], "Low")


if __name__ == "__main__":
    unittest.main()
