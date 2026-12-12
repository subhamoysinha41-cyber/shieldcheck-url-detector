import json

import azure.functions as func

from src.services.reputation_provider import ReputationProvider


health_bp = func.Blueprint()


@health_bp.route(route="health", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def health(req: func.HttpRequest) -> func.HttpResponse:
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
    status_code = 200 if provider_status != "degraded" else 503
    return func.HttpResponse(
        json.dumps(body),
        status_code=status_code,
        mimetype="application/json",
    )
