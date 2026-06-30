from abc import ABC, abstractmethod

import httpx

from app.config import settings


class AIProvider(ABC):
    @abstractmethod
    async def analyze_file(self, filename: str, context: str) -> dict:
        ...

    @abstractmethod
    async def chat(self, message: str, context: str) -> str:
        ...


class OllamaProvider(AIProvider):
    def __init__(self):
        self.base_url = settings.ollama_base_url
        self.model = settings.ollama_model

    async def analyze_file(self, filename: str, context: str) -> dict:
        prompt = (
            f"Analyze this file and respond in JSON with keys: category, priority, tags, reason.\n"
            f"Filename: {filename}\nContext: {context}"
        )
        response = await self._generate(prompt)
        return {"summary": response, "category": "General", "priority": "Normal", "tags": []}

    async def chat(self, message: str, context: str) -> str:
        prompt = f"Context (local files only):\n{context}\n\nUser: {message}"
        return await self._generate(prompt)

    async def _generate(self, prompt: str) -> str:
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(
                    f"{self.base_url}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False},
                )
                if resp.status_code == 200:
                    return resp.json().get("response", "No response from Ollama.")
                return f"Ollama unavailable (status {resp.status_code}). Start Ollama to enable AI features."
        except httpx.ConnectError:
            return "Ollama is not running. Install and start Ollama for local AI features."


class OpenAIProvider(AIProvider):
    async def analyze_file(self, filename: str, context: str) -> dict:
        return {"summary": "Cloud AI not configured.", "category": "General", "priority": "Normal", "tags": []}

    async def chat(self, message: str, context: str) -> str:
        return "Configure OPENAI_API_KEY and enable cloud AI in Settings to use this feature."


def get_ai_provider() -> AIProvider:
    providers = {
        "ollama": OllamaProvider,
        "openai": OpenAIProvider,
    }
    cls = providers.get(settings.ai_provider, OllamaProvider)
    return cls()
