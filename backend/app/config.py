from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    app_name: str = "Qlean API"
    api_prefix: str = "/api"
    database_url: str = f"sqlite+aiosqlite:///{Path.home() / '.qlean' / 'qlean.db'}"
    data_dir: Path = Path.home() / ".qlean"
    ai_provider: str = "ollama"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3"
    scan_locations: list[str] = []
    excluded_folders: list[str] = []
    performance_mode: bool = False
    privacy_mode: bool = True

    model_config = {"env_prefix": "QLEAN_"}

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        if not self.scan_locations:
            home = Path.home()
            self.scan_locations = [
                str(home / "Desktop"),
                str(home / "Documents"),
                str(home / "Downloads"),
                str(home / "Pictures"),
                str(home / "Videos"),
                str(home / "Music"),
            ]


settings = Settings()
