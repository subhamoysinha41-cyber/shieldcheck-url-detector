import unittest

from fastapi.testclient import TestClient

from render_app import app


class RenderApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_endpoint_reports_api_status(self):
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["services"]["urlAnalysisApi"]["state"], "operational")

    def test_analysis_endpoint_returns_analysis(self):
        response = self.client.post("/api/analyze", json={"url": "https://example.com"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["url"], "https://example.com/")
        self.assertIn("mlPrediction", response.json())

    def test_features_endpoint_requires_a_string_url(self):
        response = self.client.post("/api/features", json={"url": ["invalid"]})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["error"]["code"], "VALIDATION_ERROR")


if __name__ == "__main__":
    unittest.main()
