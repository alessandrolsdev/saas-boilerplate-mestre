from app.core.config import Settings


def test_settings_default_cors_supports_vite_localhost_and_loopback():
    settings = Settings(_env_file=None, SECRET_KEY="test-secret")

    assert "http://localhost:5173" in settings.BACKEND_CORS_ORIGINS
    assert "http://127.0.0.1:5173" in settings.BACKEND_CORS_ORIGINS


def test_settings_accepts_comma_separated_cors_origins():
    settings = Settings(
        _env_file=None,
        SECRET_KEY="test-secret",
        BACKEND_CORS_ORIGINS="http://localhost:5173, http://localhost:3000",
    )

    assert settings.BACKEND_CORS_ORIGINS == [
        "http://localhost:5173",
        "http://localhost:3000",
    ]


def test_settings_accepts_json_cors_origins():
    settings = Settings(
        _env_file=None,
        SECRET_KEY="test-secret",
        BACKEND_CORS_ORIGINS='["http://localhost:5173", "http://localhost:3000"]',
    )

    assert settings.BACKEND_CORS_ORIGINS == [
        "http://localhost:5173",
        "http://localhost:3000",
    ]
