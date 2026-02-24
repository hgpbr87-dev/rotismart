from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import engine, Base
from app.routes import produccion, ventas, finanzas, inventario, personal, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown
    engine.dispose()


app = FastAPI(
    title="RotoSmart API",
    description="Sistema de gestión para rotiserías",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(produccion.router, prefix="/api/produccion", tags=["produccion"])
app.include_router(ventas.router, prefix="/api/ventas", tags=["ventas"])
app.include_router(finanzas.router, prefix="/api/finanzas", tags=["finanzas"])
app.include_router(inventario.router, prefix="/api/inventario", tags=["inventario"])
app.include_router(personal.router, prefix="/api/personal", tags=["personal"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])


@app.get("/")
async def root():
    return {
        "message": "RotoSmart API",
        "version": "1.0.0",
        "status": "online"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
