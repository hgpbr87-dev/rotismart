from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta

from app.database import get_db
from app.models import ProduccionDiaria
from app.schemas import ProduccionCreate, ProduccionResponse, ProduccionStats

router = APIRouter()


@router.get("/", response_model=List[ProduccionResponse])
def get_produccion(
    skip: int = 0,
    limit: int = 100,
    sucursal_id: str = None,
    fecha_desde: date = None,
    fecha_hasta: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(ProduccionDiaria)
    
    if sucursal_id:
        query = query.filter(ProduccionDiaria.sucursal_id == sucursal_id)
    if fecha_desde:
        query = query.filter(ProduccionDiaria.fecha >= fecha_desde)
    if fecha_hasta:
        query = query.filter(ProduccionDiaria.fecha <= fecha_hasta)
    
    return query.order_by(ProduccionDiaria.fecha.desc()).offset(skip).limit(limit).all()


@router.get("/hoy", response_model=ProduccionResponse)
def get_produccion_hoy(sucursal_id: str, db: Session = Depends(get_db)):
    hoy = date.today()
    produccion = db.query(ProduccionDiaria).filter(
        ProduccionDiaria.sucursal_id == sucursal_id,
        ProduccionDiaria.fecha == hoy
    ).first()
    
    if not produccion:
        raise HTTPException(status_code=404, detail="No hay producción registrada para hoy")
    
    return produccion


@router.post("/", response_model=ProduccionResponse)
def create_produccion(produccion: ProduccionCreate, db: Session = Depends(get_db)):
    from datetime import datetime
    
    db_produccion = ProduccionDiaria(
        **produccion.dict(),
        dia_semana=produccion.fecha.weekday()
    )
    db.add(db_produccion)
    db.commit()
    db.refresh(db_produccion)
    return db_produccion


@router.put("/{produccion_id}", response_model=ProduccionResponse)
def update_produccion(produccion_id: str, produccion: ProduccionCreate, db: Session = Depends(get_db)):
    db_produccion = db.query(ProduccionDiaria).filter(ProduccionDiaria.id == produccion_id).first()
    if not db_produccion:
        raise HTTPException(status_code=404, detail="Producción no encontrada")
    
    for key, value in produccion.dict().items():
        setattr(db_produccion, key, value)
    
    db.commit()
    db.refresh(db_produccion)
    return db_produccion


@router.get("/stats/merma", response_model=ProduccionStats)
def get_stats_merma(
    sucursal_id: str,
    dias: int = 30,
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    fecha_desde = date.today() - timedelta(days=dias)
    
    stats = db.query(
        func.avg(
            ((ProduccionDiaria.peso_crudo_total - ProduccionDiaria.peso_cocido_total) / 
             func.nullif(ProduccionDiaria.peso_crudo_total, 0)) * 100
        ).label("merma_promedio"),
        func.avg(ProduccionDiaria.tiempo_horno_minutos).label("tiempo_horno_promedio"),
        func.sum(ProduccionDiaria.pollos_vendidos).label("total_pollos"),
        func.avg(ProduccionDiaria.gas_consumido_estimado).label("gas_promedio")
    ).filter(
        ProduccionDiaria.sucursal_id == sucursal_id,
        ProduccionDiaria.fecha >= fecha_desde
    ).first()
    
    return {
        "merma_promedio": float(stats.merma_promedio) if stats.merma_promedio else 0,
        "tiempo_horno_promedio": float(stats.tiempo_horno_promedio) if stats.tiempo_horno_promedio else 0,
        "total_pollos": int(stats.total_pollos) if stats.total_pollos else 0,
        "gas_promedio": float(stats.gas_promedio) if stats.gas_promedio else 0
    }


@router.get("/sugerencia/{fecha}")
def get_sugerencia_produccion(fecha: date, sucursal_id: str, db: Session = Depends(get_db)):
    """Calcula sugerencia de producción basada en promedio de últimos 3 días iguales"""
    from sqlalchemy import func
    
    dia_semana = fecha.weekday()
    
    # Obtener últimos 3 días iguales
    dias_anteriores = db.query(ProduccionDiaria).filter(
        ProduccionDiaria.sucursal_id == sucursal_id,
        ProduccionDiaria.dia_semana == dia_semana,
        ProduccionDiaria.fecha < fecha
    ).order_by(ProduccionDiaria.fecha.desc()).limit(3).all()
    
    if len(dias_anteriores) == 0:
        return {"sugerencia": 0, "confianza": 0, "metodo": "insuficiente_data"}
    
    promedio = sum(d.pollos_vendidos for d in dias_anteriores) / len(dias_anteriores)
    sugerencia = int(promedio * 1.10)  # 10% buffer
    
    return {
        "sugerencia": sugerencia,
        "confianza": min(len(dias_anteriores) / 3, 1.0),
        "metodo": "promedio_3_dias",
        "datos_usados": len(dias_anteriores),
        "promedio_historico": promedio
    }
