"""Shared API-facing type definitions."""

from typing import Literal, Optional

Verdict = Literal["Low", "Medium", "High", "Critical"]
ProviderStatus = Literal["operational", "degraded", "disabled"]
