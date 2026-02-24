from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta

from app.database import get_db
from app.models import FinanzasDiarias
from app.schemas import FinanzasCreate, FinanzasResponse, FinanzasStats

router = APIRouter()


@router.get("/", response_model=List[FinanzasResponse])
def get_finanzas(
    skip: int = 0,
    limit: int = 100,
    sucursal_id: str = None,
    fecha_desde: date = None,
    fecha_hasta: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(FinanzasDiarias)
    
    if sucursal_id:
        query = query.filter(FinanzasDiarias.sucursal_id == sucursal_id)
    if fecha_desde:
        query = query.filter(FinanzasDiarias.fecha >= fecha_desde)
    if fecha_hasta:
        query = query.filter(FinanzasDiarias.fecha <= fecha_hasta)
    
    return query.order_by(FinanzasDiarias.fecha.desc()).offset(skip).limit(limit).all()


@router.get("/hoy", response_model=FinanzasResponse)
def get_finanzas_hoy(sucursal_id: str, db: Session = Depends(get_db)):
    hoy = date.today()
    finanzas = db.query(FinanzasDiarias).filter(
        FinanzasDiarias.sucursal_id == sucursal_id,
        FinanzasDiarias.fecha == hoy
    ).first()
    
    if not finanzas:
        raise HTTPException(status_code=404, detail="No hay datos financieros para hoy")
    
    return finanzas


@router.post("/", response_model=FinanzasResponse)
def create_finanzas(finanzas: FinanzasCreate, db: Session = Depends(get_db)):
    db_finanzas = FinanzasDiarias(**finanzas.dict())
    db.add(db_finanzas)
    db.commit()
    db.refresh(db_finanzas)
    return db_finanzas


@router.get("/stats/margenes", response_model=FinanzasStats)
def get_stats_margenes(
    sucursal_id: str,
    dias: int = 30,
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    fecha_desde = date.today() - timedelta(days=dias)
    
    stats = db.query(
        func.sum(FinanzasDiarias.ingresos_brutos).label("total_ingresos"),
        func.sum(FinanzasDiarias.costo_pollo).label("total_pollo"),
        func.sum(FinanzasDiarias.costo_gas + FinanzasDiarias.costo_insumos).label("total_insumos"),
        func.sum(FinanzasDiarias.costo_laboral).label("total_laboral"),
        func.sum(FinanzasDiarias.costo_alquiler + FinanzasDiarias.costo_servicios).label("total_fijos")
    ).filter(
        FinanzasDiarias.sucursal_id == sucursal_id,
        FinanzasDiarias.fecha >= fecha_desde
    ).first()
    
    ingresos = float(stats.total_ingresos) if stats.total_ingresos else 0
    costos_vars = float(stats.total_pollo + stats.total_insumos) if stats.total_pollo else 0
    costos_totales = float(stats.total_pollo + stats.total_insumos + stats.total_laboral + stats.total_fijos) if stats.total_pollo else 0
    
    return {
        "ingresos_totales": ingresos,
        "costos_variables": costos_vars,
        "costos_fijos": float(stats.total_laboral + stats.total_fijos) if stats.total_laboral else 0,
        "margen_bruto": ingresos - costos_vars,
        "margen_neto": ingresos - costos_totales,
        "margen_bruto_pct": ((ingresos - costos_vars) / ingresos * 100) if ingresos > 0 else 0,
        "margen_neto_pct": ((ingresos - costos_totales) / ingresos * 100) if ingresos > 0 else 0,
        "food_cost_pct": (float(stats.total_pollo) / ingresos * 100) if ingresos > 0 else 0
    }
