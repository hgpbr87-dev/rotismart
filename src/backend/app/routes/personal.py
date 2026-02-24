from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel

from app.database import get_db
from app.models import InventarioSemanal, Empleado, ChecklistDiario

router = APIRouter()


# Inventario
@router.get("/inventario")
def get_inventario(
    sucursal_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    return db.query(InventarioSemanal).filter(
        InventarioSemanal.sucursal_id == sucursal_id
    ).order_by(InventarioSemanal.semana_inicio.desc()).offset(skip).limit(limit).all()


@router.post("/inventario")
def create_inventario(
    data: dict,
    db: Session = Depends(get_db)
):
    from datetime import datetime
    
    inventario = InventarioSemanal(**data)
    db.add(inventario)
    db.commit()
    db.refresh(inventario)
    return inventario


# Empleados
class EmpleadoCreate(BaseModel):
    sucursal_id: str
    nombre: str
    apellido: str
    dni: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    rol: str
    sueldo_mensual: Optional[float] = None
    fecha_ingreso: date


@router.get("/empleados", response_model=List[dict])
def get_empleados(
    sucursal_id: str,
    activo: bool = True,
    db: Session = Depends(get_db)
):
    return db.query(Empleado).filter(
        Empleado.sucursal_id == sucursal_id,
        Empleado.activo == activo
    ).all()


@router.post("/empleados")
def create_empleado(empleado: EmpleadoCreate, db: Session = Depends(get_db)):
    db_empleado = Empleado(**empleado.dict())
    db.add(db_empleado)
    db.commit()
    db.refresh(db_empleado)
    return db_empleado


# Checklists
@router.get("/checklists")
def get_checklists(
    sucursal_id: str,
    fecha: date,
    db: Session = Depends(get_db)
):
    return db.query(ChecklistDiario).filter(
        ChecklistDiario.sucursal_id == sucursal_id,
        ChecklistDiario.fecha == fecha
    ).all()


@router.post("/checklists")
def create_checklist(data: dict, db: Session = Depends(get_db)):
    checklist = ChecklistDiario(**data)
    db.add(checklist)
    db.commit()
    db.refresh(checklist)
    return checklist
