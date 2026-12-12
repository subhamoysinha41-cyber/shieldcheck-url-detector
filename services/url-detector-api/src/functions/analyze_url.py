import json

import azure.functions as func
from pydantic import ValidationError

from src.models.analysis import AnalyzeRequest
from src.services.url_analyzer import UrlAnalyzer


analyze_bp = func.Blueprint()


def error_response(code: str, message: str, status: int, details=None):
    body = {"error": {"code": code, "message": message, "details": details or []}}
    return func.HttpResponse(
        json.dumps(body),
        status_code=status,
        mimetype="application/json",
    )


@analyze_bp.route(route="analyze", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def analyze_url(req: func.HttpRequest) -> func.HttpResponse:
    try:
        payload = req.get_json()
    except ValueError:
        return error_response("INVALID_JSON", "Request body must contain valid JSON", 422)

    try:
        request = AnalyzeRequest.model_validate(payload)
        result = UrlAnalyzer().analyze(str(request.url))
        return func.HttpResponse(
            result.model_dump_json(by_alias=True),
            status_code=200,
            mimetype="application/json",
        )
    except ValidationError as exc:
        details = [
            {"field": ".".join(str(part) for part in error["loc"]), "message": error["msg"]}
            for error in exc.errors()
        ]
        return error_response("VALIDATION_ERROR", "The submitted URL is invalid", 422, details)
    except Exception:
        return error_response(
            "ANALYSIS_FAILED",
            "URL analysis could not be completed",
            503,
            [{"reason": "An unexpected service error occurred"}],
        )
