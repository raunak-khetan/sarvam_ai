from pathlib import Path
from sarvamai import SarvamAI
from sarvamai.play import save
import os


def load_env(path: str = ".env") -> None:
    env_file = Path(path)
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


load_env()
api_key = os.environ.get("SARVAM_API_KEY", "").strip()
if not api_key:
    raise SystemExit("SARVAM_API_KEY is not set. Add it to .env and try again.")
client = SarvamAI(api_subscription_key=api_key, timeout=90)

try:
    response = client.text_to_speech.convert(
        text="<happy>You came back! [LAUGH] I knew you would.",
        language_code="en-IN",
        model="bulbul:v4-pro",
        speaker="aparna_en_companion",
    )
    save(response, "output.wav")
    print("Saved output.wav")
except Exception as e:
    print(f"Request failed: {e}")
