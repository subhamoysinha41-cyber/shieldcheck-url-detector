import json

import azure.functions as func

from src.services.feature_extractor import UrlFeatureExtractor


features_bp = func.Blueprint()


@features_bp.route(route="features", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def extract_features(req: func.HttpRequest) -> func.HttpResponse:
    try:
        payload = req.get_json()
    except ValueError:
        return func.HttpResponse(
            json.dumps({"error": {"code": "INVALID_JSON", "message": "Request body must contain valid JSON"}}),
            status_code=422,
            mimetype="application/json",
        )

    raw_url = payload.get("url") if isinstance(payload, dict) else None
    if not isinstance(raw_url, str):
        return func.HttpResponse(
            json.dumps({"error": {"code": "VALIDATION_ERROR", "message": "The url field must be a string"}}),
            status_code=422,
            mimetype="application/json",
        )

    signals = UrlFeatureExtractor().extract(raw_url)
    return func.HttpResponse(
        signals.model_dump_json(),
        status_code=200,
        mimetype="application/json",
    )
