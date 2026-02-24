from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta
from pydantic import BaseModel

from app.database import get_db
from app.models import InventarioSemanal, Proveedor, OrdenCompra

router = APIRouter()


class InventarioCreate(BaseModel):
    sucursal_id: str
    semana_inicio: date
    stock_inicial_pollo_kg: float = 0
    compras_semana_kg: float = 0
    consumo_real_kg: float = 0
    stock_final_pollo_kg: float = 0
    consumo_teorico_kg: float = 0
    costo_kilo_pollo: float = 0
    notas: str = None


@router.get("/")
def get_inventario(
    sucursal_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    return db.query(InventarioSemanal).filter(
        InventarioSemanal.sucursal_id == sucursal_id
    ).order_by(InventarioSemanal.semana_inicio.desc()).offset(skip).limit(limit).all()


@router.post("/")
def create_inventario(data: InventarioCreate, db: Session = Depends(get_db)):
    from datetime import datetime
    
    semana_numero = data.semana_inicio.isocalendar()[1]
    año = data.semana_inicio.year
    
    inventario = InventarioSemanal(
        **data.dict(),
        semana_numero=semana_numero,
        año=año
    )
    db.add(inventario)
    db.commit()
    db.refresh(inventario)
    return inventario


@router.get("/alertas")
def get_alertas_inventario(sucursal_id: str, db: Session = Depends(get_db)):
    """Obtener semanas con diferencias significativas"""
    return db.query(InventarioSemanal).filter(
        InventarioSemanal.sucursal_id == sucursal_id,
        InventarioSemanal.alerta_diferencia == True
    ).order_by(InventarioSemanal.semana_inicio.desc()).limit(10).all()


# Proveedores
class ProveedorCreate(BaseModel):
    sucursal_id: str
    nombre: str
    contacto: str = None
    telefono: str = None
    email: str = None
    producto_principal: str = None
    precio_referencia: float = None


@router.get("/proveedores")
def get_proveedores(sucursal_id: str, db: Session = Depends(get_db)):
    return db.query(Proveedor).filter(
        Proveedor.sucursal_id == sucursal_id,
        Proveedor.activo == True
    ).all()


@router.post("/proveedores")
def create_proveedor(data: ProveedorCreate, db: Session = Depends(get_db)):
    proveedor = Proveedor(**data.dict())
    db.add(proveedor)
    db.commit()
    db.refresh(proveedor)
    return proveedor


# Órdenes de compra
class OrdenCompraCreate(BaseModel):
    sucursal_id: str
    proveedor_id: str
    fecha: date
    producto: str
    cantidad_kg: float
    precio_kg: float
    notas: str = None


@router.get("/ordenes")
def get_ordenes(
    sucursal_id: str,
    estado: str = None,
    db: Session = Depends(get_db)
):
    query = db.query(OrdenCompra).filter(OrdenCompra.sucursal_id == sucursal_id)
    if estado:
        query = query.filter(OrdenCompra.estado == estado)
    return query.order_by(OrdenCompra.fecha.desc()).all()


@router.post("/ordenes")
def create_orden(data: OrdenCompraCreate, db: Session = Depends(get_db)):
    orden = OrdenCompra(**data.dict())
    db.add(orden)
    db.commit()
    db.refresh(orden)
    return orden


@router.put("/ordenes/{orden_id}")
def update_orden_estado(
    orden_id: str,
    estado: str,
    db: Session = Depends(get_db)
):
    orden = db.query(OrdenCompra).filter(OrdenCompra.id == orden_id).first()
    if not orden:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    
    orden.estado = estado
    db.commit()
    db.refresh(orden)
    return orden
