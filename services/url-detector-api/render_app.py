import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import ValidationError

from src.models.analysis import AnalyzeRequest
from src.services.feature_extractor import UrlFeatureExtractor
from src.services.reputation_provider import ReputationProvider
from src.services.url_analyzer import UrlAnalyzer


def _allowed_origins() -> list[str]:
    configured = os.getenv("CORS_ORIGINS", "*")
    return [origin.strip() for origin in configured.split(",") if origin.strip()]


app = FastAPI(title="ShieldCheck URL Analysis API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def _error_response(code: str, message: str, status: int, details: list | None = None) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={"error": {"code": code, "message": message, "details": details or []}},
    )


@app.post("/api/analyze")
async def analyze_url(request: Request) -> Response:
    try:
        payload = await request.json()
    except ValueError:
        return _error_response("INVALID_JSON", "Request body must contain valid JSON", 422)

    try:
        analysis_request = AnalyzeRequest.model_validate(payload)
        result = UrlAnalyzer().analyze(str(analysis_request.url))
        return JSONResponse(content=result.model_dump(by_alias=True))
    except ValidationError as exc:
        details = [
            {"field": ".".join(str(part) for part in error["loc"]), "message": error["msg"]}
            for error in exc.errors()
        ]
        return _error_response("VALIDATION_ERROR", "The submitted URL is invalid", 422, details)
    except Exception:
        return _error_response(
            "ANALYSIS_FAILED",
            "URL analysis could not be completed",
            503,
            [{"reason": "An unexpected service error occurred"}],
        )


@app.post("/api/features")
async def extract_features(request: Request) -> Response:
    try:
        payload = await request.json()
    except ValueError:
        return _error_response("INVALID_JSON", "Request body must contain valid JSON", 422)

    raw_url = payload.get("url") if isinstance(payload, dict) else None
    if not isinstance(raw_url, str):
        return _error_response("VALIDATION_ERROR", "The url field must be a string", 422)

    signals = UrlFeatureExtractor().extract(raw_url)
    return JSONResponse(content=signals.model_dump())


@app.get("/api/health")
async def health() -> Response:
    provider = ReputationProvider()
    provider_status = "disabled"
    provider_detail = "Optional reputation provider is not configured"

    if provider.endpoint:
        provider_status = "degraded"
        provider_detail = "Reputation provider requires verification"

    body = {
        "status": "operational" if provider_status != "degraded" else "degraded",
        "services": {
            "urlAnalysisApi": {"state": "operational", "detail": "HTTP runtime is available"},
            "reputationProvider": {"state": provider_status, "detail": provider_detail},
        },
    }
    return JSONResponse(content=body, status_code=200 if provider_status != "degraded" else 503)
