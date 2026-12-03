from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import http_client
from app.core.config import settings
from app.core.database import get_session
from app.routes import history, weather


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Sobe e derruba recursos compartilhados (pool HTTP, etc.)."""
    await http_client.startup()
    try:
        yield
    finally:
        await http_client.shutdown()


app = FastAPI(
    title="Skytime API",
    description="API do dashboard de clima Skytime.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=False,  # não usamos cookies/sessão
    allow_methods=["GET"],
    allow_headers=["*"],
)

app.include_router(weather.router)
app.include_router(history.router)


@app.get("/")
def root():
    return {"app": "Skytime API", "status": "ok"}


@app.get("/health")
async def health(session: AsyncSession = Depends(get_session)):
    """Health check que também toca o banco.

    O cron-job.org pinga esta rota pra manter o Render acordado. Fazer um
    SELECT 1 aqui conta como atividade no Supabase free, que pausa o projeto
    após ~7 dias sem uso (foi o que derrubou a produção em nov/2026).
    """
    try:
        await session.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001 — qualquer falha de conexão = banco fora
        return JSONResponse(
            status_code=503,
            content={"status": "unhealthy", "database": "unreachable"},
        )
    return {"status": "healthy", "database": "ok"}
