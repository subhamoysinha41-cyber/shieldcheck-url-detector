import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SERVICES = ROOT.parent

if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
if str(SERVICES) not in sys.path:
    sys.path.insert(0, str(SERVICES))

import azure.functions as func

from src.functions.analyze_url import analyze_bp
from src.functions.features import features_bp
from src.functions.health import health_bp


app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)
app.register_functions(analyze_bp)
app.register_functions(features_bp)
app.register_functions(health_bp)
