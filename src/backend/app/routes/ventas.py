from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta

from app.database import get_db
from app.models import VentasDiarias
from app.schemas import VentasCreate, VentasResponse, VentasStats

router = APIRouter()


@router.get("/", response_model=List[VentasResponse])
def get_ventas(
    skip: int = 0,
    limit: int = 100,
    sucursal_id: str = None,
    fecha_desde: date = None,
    fecha_hasta: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(VentasDiarias)
    
    if sucursal_id:
        query = query.filter(VentasDiarias.sucursal_id == sucursal_id)
    if fecha_desde:
        query = query.filter(VentasDiarias.fecha >= fecha_desde)
    if fecha_hasta:
        query = query.filter(VentasDiarias.fecha <= fecha_hasta)
    
    return query.order_by(VentasDiarias.fecha.desc()).offset(skip).limit(limit).all()


@router.get("/hoy", response_model=VentasResponse)
def get_ventas_hoy(sucursal_id: str, db: Session = Depends(get_db)):
    hoy = date.today()
    ventas = db.query(VentasDiarias).filter(
        VentasDiarias.sucursal_id == sucursal_id,
        VentasDiarias.fecha == hoy
    ).first()
    
    if not ventas:
        raise HTTPException(status_code=404, detail="No hay ventas registradas para hoy")
    
    return ventas


@router.post("/", response_model=VentasResponse)
def create_ventas(ventas: VentasCreate, db: Session = Depends(get_db)):
    db_ventas = VentasDiarias(
        **ventas.dict(),
        dia_semana=ventas.fecha.weekday()
    )
    db.add(db_ventas)
    db.commit()
    db.refresh(db_ventas)
    return db_ventas


@router.put("/{ventas_id}", response_model=VentasResponse)
def update_ventas(ventas_id: str, ventas: VentasCreate, db: Session = Depends(get_db)):
    db_ventas = db.query(VentasDiarias).filter(VentasDiarias.id == ventas_id).first()
    if not db_ventas:
        raise HTTPException(status_code=404, detail="Ventas no encontradas")
    
    for key, value in ventas.dict().items():
        setattr(db_ventas, key, value)
    
    db.commit()
    db.refresh(db_ventas)
    return db_ventas


@router.get("/stats/resumen", response_model=VentasStats)
def get_stats_ventas(
    sucursal_id: str,
    dias: int = 30,
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    fecha_desde = date.today() - timedelta(days=dias)
    
    stats = db.query(
        func.sum(VentasDiarias.total_ventas).label("total_ventas"),
        func.avg(VentasDiarias.total_ventas / func.nullif(VentasDiarias.total_pedidos, 0)).label("ticket_promedio"),
        func.sum(VentasDiarias.total_pedidos).label("total_pedidos"),
        func.sum(VentasDiarias.ventas_rappi).label("total_rappi"),
        func.sum(VentasDiarias.ventas_whatsapp).label("total_whatsapp"),
        func.sum(VentasDiarias.ventas_local).label("total_local")
    ).filter(
        VentasDiarias.sucursal_id == sucursal_id,
        VentasDiarias.fecha >= fecha_desde
    ).first()
    
    total_ventas = float(stats.total_ventas) if stats.total_ventas else 0
    
    return {
        "total_ventas": total_ventas,
        "ticket_promedio": float(stats.ticket_promedio) if stats.ticket_promedio else 0,
        "total_pedidos": int(stats.total_pedidos) if stats.total_pedidos else 0,
        "porcentaje_rappi": (float(stats.total_rappi) / total_ventas * 100) if total_ventas > 0 else 0,
        "porcentaje_whatsapp": (float(stats.total_whatsapp) / total_ventas * 100) if total_ventas > 0 else 0,
        "porcentaje_local": (float(stats.total_local) / total_ventas * 100) if total_ventas > 0 else 0,
    }
