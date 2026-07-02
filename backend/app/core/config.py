"""
Configurações da Aplicação.

Este módulo define as configurações globais da aplicação usando Pydantic BaseSettings.
As configurações são carregadas de variáveis de ambiente ou de um arquivo .env.
"""
from typing import Optional

from pydantic import field_validator
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """
    Classe de configurações da aplicação.
    
    Attributes:
    PROJECT_NAME (str): Nome do projeto.
        API_V1_STR (str): Prefixo da API V1.
        SECRET_KEY (str): Chave secreta para assinatura de tokens JWT.
        ALGORITHM (str): Algoritmo de criptografia usado nos tokens (ex: HS256).
        ACCESS_TOKEN_EXPIRE_MINUTES (int): Tempo de expiração do token de acesso em minutos.
        DATABASE_URL (str): URL de conexão com o banco de dados.
    """
    PROJECT_NAME: str = "SaaS Mestre"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    DATABASE_URL: str = "sqlite:///./sql_app.db"
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
    ]
    AI_PROVIDER: str = "gemini"
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.5-flash"
    GEMINI_FALLBACK_MODEL: str = "gemini-3.1-flash-lite"
    CHAT_MESSAGE_MAX_CHARS: int = 2000
    CHAT_RATE_LIMIT_WINDOW_SECONDS: int = 60
    CHAT_RATE_LIMIT_MAX_MESSAGES: int = 20

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        """Aceita lista JSON ou string separada por vírgulas para Docker/.env."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    class Config:
        """Configurações do Pydantic."""
        env_file = ".env"
        case_sensitive = True

settings = Settings()
