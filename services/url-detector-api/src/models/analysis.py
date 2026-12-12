from typing import List, Literal

from pydantic import BaseModel, Field, HttpUrl, field_validator


class AnalyzeRequest(BaseModel):
    url: HttpUrl

    @field_validator("url")
    @classmethod
    def allowed_scheme(cls, value: HttpUrl) -> HttpUrl:
        if value.scheme not in {"http", "https"}:
            raise ValueError("Only HTTP and HTTPS URLs are allowed")
        return value


class Finding(BaseModel):
    code: str
    message: str
    weight: int = Field(ge=0)


class FeatureSignals(BaseModel):
    lexical: dict[str, str | int | bool | list[str]]
    host_based: dict[str, str | int | bool | list[str]]
    content_based: dict[str, str | int | bool | list[str]]


class MLPrediction(BaseModel):
    label: Literal["suspicious", "likely_benign"]
    suspiciousProbability: float = Field(ge=0, le=1)
    topSignals: list[str]
    modelVersion: str
    trainingData: str


class AnalysisResponse(BaseModel):
    url: str
    verdict: Literal["Low", "Medium", "High", "Critical"]
    score: int = Field(ge=0, le=100)
    findings: List[Finding]
    providerStatus: Literal["operational", "degraded", "disabled"]
    features: FeatureSignals
    mlPrediction: MLPrediction


class HealthService(BaseModel):
    state: Literal["operational", "degraded", "disabled"]
    detail: str


class HealthResponse(BaseModel):
    status: Literal["operational", "degraded"]
    services: dict[str, HealthService]
