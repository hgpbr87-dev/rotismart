from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from pydantic import BaseModel

from app.database import get_db
from app.models import Empleado, ChecklistDiario, Turno

router = APIRouter()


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


@router.get("/empleados")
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
def create_empleado(data: EmpleadoCreate, db: Session = Depends(get_db)):
    empleado = Empleado(**data.dict())
    db.add(empleado)
    db.commit()
    db.refresh(empleado)
    return empleado


@router.put("/empleados/{empleado_id}")
def update_empleado(
    empleado_id: str,
    data: EmpleadoCreate,
    db: Session = Depends(get_db)
):
    empleado = db.query(Empleado).filter(Empleado.id == empleado_id).first()
    if not empleado:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    
    for key, value in data.dict().items():
        setattr(empleado, key, value)
    
    db.commit()
    db.refresh(empleado)
    return empleado


@router.delete("/empleados/{empleado_id}")
def deactivate_empleado(empleado_id: str, db: Session = Depends(get_db)):
    empleado = db.query(Empleado).filter(Empleado.id == empleado_id).first()
    if not empleado:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    
    empleado.activo = False
    db.commit()
    return {"message": "Empleado desactivado"}


# Checklists
class ChecklistCreate(BaseModel):
    sucursal_id: str
    empleado_id: str
    fecha: date
    turno: str
    apertura_horno_limpio: bool = False
    apertura_pollo_temperatura: bool = False
    apertura_guarniciones_listas: bool = False
    apertura_baño_limpio: bool = False
    apertura_cajon_cambio: bool = False
    cierre_horno_apagado: bool = False
    cierre_sobrantes_refrigerados: bool = False
    cierre_caja_contada: bool = False
    cierre_local_limpio: bool = False
    cierre_puertas_cerradas: bool = False
    llegada_puntual: bool = False
    hora_llegada: Optional[str] = None
    hora_esperada: Optional[str] = None
    errores_operativos: int = 0
    feedback_negativo: int = 0
    observaciones: Optional[str] = None


@router.get("/checklists")
def get_checklists(
    sucursal_id: str,
    fecha: date = None,
    empleado_id: str = None,
    db: Session = Depends(get_db)
):
    query = db.query(ChecklistDiario).filter(ChecklistDiario.sucursal_id == sucursal_id)
    
    if fecha:
        query = query.filter(ChecklistDiario.fecha == fecha)
    if empleado_id:
        query = query.filter(ChecklistDiario.empleado_id == empleado_id)
    
    return query.order_by(ChecklistDiario.fecha.desc()).all()


@router.post("/checklists")
def create_checklist(data: ChecklistCreate, db: Session = Depends(get_db)):
    checklist = ChecklistDiario(**data.dict())
    db.add(checklist)
    db.commit()
    db.refresh(checklist)
    return checklist


# Turnos
class TurnoCreate(BaseModel):
    sucursal_id: str
    empleado_id: str
    fecha: date
    hora_inicio: str
    hora_fin: str
    tipo_turno: str = "regular"


@router.get("/turnos")
def get_turnos(
    sucursal_id: str,
    fecha_desde: date = None,
    fecha_hasta: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(Turno).filter(Turno.sucursal_id == sucursal_id)
    
    if fecha_desde:
        query = query.filter(Turno.fecha >= fecha_desde)
    if fecha_hasta:
        query = query.filter(Turno.fecha <= fecha_hasta)
    
    return query.order_by(Turno.fecha.desc(), Turno.hora_inicio).all()


@router.post("/turnos")
def create_turno(data: TurnoCreate, db: Session = Depends(get_db)):
    turno = Turno(**data.dict())
    db.add(turno)
    db.commit()
    db.refresh(turno)
    return turno


@router.put("/turnos/{turno_id}/confirmar")
def confirmar_turno(turno_id: str, db: Session = Depends(get_db)):
    turno = db.query(Turno).filter(Turno.id == turno_id).first()
    if not turno:
        raise HTTPException(status_code=404, detail="Turno no encontrado")
    
    turno.confirmado = True
    db.commit()
    db.refresh(turno)
    return turno
