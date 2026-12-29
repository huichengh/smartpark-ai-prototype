"""园智汇 —— 全局配置。

数据库使用 SQLAlchemy URL 配置，默认 SQLite（演示环境），
可通过 DATABASE_URL 指向已安装驱动并准备好数据的 PostgreSQL。
"""
from __future__ import annotations

import os
import secrets
from pathlib import Path

# 读取 backend/.env（不覆盖已有的系统环境变量）。
# 这样切换大模型只需要改一个被 gitignore 的文件，不必每次开新终端都 set 一遍。
try:
    from dotenv import load_dotenv

    # 只在"本机"读取密钥：优先用户目录下的文件，其次项目内 .env。
    # 之所以挪出项目目录——部署时整个 backend/ 会被打包上传，
    # 放在里面的 .env 会跟着上到公网，等于把 key 交给所有访问者。
    _external = Path.home() / ".workbuddy" / "smartpark.env"
    if _external.exists():
        load_dotenv(_external, override=False)
    load_dotenv(Path(__file__).resolve().parents[2] / ".env", override=False)
except Exception:  # 没装 python-dotenv 时静默跳过，不影响只用规则模式
    pass


from functools import lru_cache
from typing import ClassVar

from pydantic import field_validator
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


class Settings(BaseSettings):
    PROJECT_NAME: str = "园智汇 SmartPark AI Operations Platform"
    API_V1_PREFIX: str = "/api"
    VERSION: ClassVar[str] = (BASE_DIR / "VERSION").read_text(encoding="utf-8").strip()

    # 演示环境默认 SQLite；正式环境设置 DATABASE_URL 指向 PostgreSQL 即可平滑切换
    # 例：postgresql+psycopg://user:pwd@host:5432/smartpark
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{(DATA_DIR / 'smartpark.db').as_posix()}")

    SECRET_KEY: str = ""

    @field_validator("SECRET_KEY")
    @classmethod
    def _signing_key(cls, value: str) -> str:
        # 旧版示例文件可能已被复制到用户配置中，不能继续使用公开的示例值。
        if not value.strip() or value == "smartpark-dev-secret-key-change-in-production":
            return secrets.token_urlsafe(48)
        return value

    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12

    # 后端监听地址。前端 vite（dev 5173 / preview 4173）的 /api 代理固定指向此端口，
    # 改端口时请同步修改 frontend/vite.config.ts 的 target，否则整站 /api 会 404。
    BACKEND_HOST: str = os.getenv("BACKEND_HOST", "127.0.0.1")
    BACKEND_PORT: int = int(os.getenv("BACKEND_PORT", "8010"))

    # AI Agent 运行模式：
    #   rule  只用本地确定性推理（默认，离线可复现）
    #   auto  优先调用大模型，失败自动回落规则
    #   llm   只用大模型，失败直接报错（用于排查模型侧问题）
    AGENT_MODE: str = os.getenv("AGENT_MODE", "rule").lower()

    # 大模型接入（任何 OpenAI 兼容端点：Ollama / DashScope / 硅基流动 …）
    LLM_BASE_URL: str = os.getenv("LLM_BASE_URL", "http://127.0.0.1:11434/v1")
    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "qwen3.6:8b")
    LLM_TIMEOUT: float = float(os.getenv("LLM_TIMEOUT", "30"))

    DEMO_DATA_LABEL: str = "演示数据"
    CORS_ORIGINS: list[str] = ["*"]

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
