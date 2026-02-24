from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date, timedelta

from app.database import get_db
from app.models import ProduccionDiaria, VentasDiarias, FinanzasDiarias

router = APIRouter()


@router.get("/resumen-hoy")
def get_resumen_hoy(sucursal_id: str, db: Session = Depends(get_db)):
    """Dashboard principal con resumen del día"""
    hoy = date.today()
    
    # Obtener datos de hoy
    produccion = db.query(ProduccionDiaria).filter(
        ProduccionDiaria.sucursal_id == sucursal_id,
        ProduccionDiaria.fecha == hoy
    ).first()
    
    ventas = db.query(VentasDiarias).filter(
        VentasDiarias.sucursal_id == sucursal_id,
        VentasDiarias.fecha == hoy
    ).first()
    
    finanzas = db.query(FinanzasDiarias).filter(
        FinanzasDiarias.sucursal_id == sucursal_id,
        FinanzasDiarias.fecha == hoy
    ).first()
    
    # Calcular métricas
    merma_pct = 0
    if produccion and produccion.peso_crudo_total:
        merma_pct = float((produccion.peso_crudo_total - produccion.peso_cocido_total) / produccion.peso_crudo_total * 100)
    
    ticket_prom = 0
    if ventas and ventas.total_pedidos:
        ticket_prom = float(ventas.total_ventas / ventas.total_pedidos)
    
    margen_pct = 0
    if finanzas and finanzas.ingresos_brutos:
        margen_pct = float((finanzas.ingresos_brutos - finanzas.costo_pollo - finanzas.costo_insumos) / finanzas.ingresos_brutos * 100)
    
    # Alertas
    alertas = []
    if merma_pct > 32:
        alertas.append({"tipo": "MERMA", "mensaje": f"Merma {merma_pct:.1f}% supera 32%", "severidad": "alta"})
    if ticket_prom < 25000:
        alertas.append({"tipo": "TICKET", "mensaje": f"Ticket ${ticket_prom:,.0f} bajo", "severidad": "media"})
    if margen_pct < 18:
        alertas.append({"tipo": "MARGEN", "mensaje": f"Margen {margen_pct:.1f}% bajo", "severidad": "alta"})
    
    return {
        "fecha": hoy.isoformat(),
        "produccion": {
            "pollos_preparados": produccion.pollos_preparados if produccion else 0,
            "pollos_vendidos": produccion.pollos_vendidos if produccion else 0,
            "merma_pct": round(merma_pct, 2),
            "alerta_merma": merma_pct > 32
        },
        "ventas": {
            "total": float(ventas.total_ventas) if ventas else 0,
            "ticket_promedio": round(ticket_prom, 2),
            "total_pedidos": ventas.total_pedidos if ventas else 0,
            "porcentaje_directo": float(ventas.ventas_whatsapp / ventas.total_ventas * 100) if ventas and ventas.total_ventas else 0
        },
        "finanzas": {
            "margen_bruto_pct": round(margen_pct, 2),
            "ingresos": float(finanzas.ingresos_brutos) if finanzas else 0
        },
        "alertas": alertas
    }


@router.get("/evolucion-semanal")
def get_evolucion_semanal(sucursal_id: str, semanas: int = 4, db: Session = Depends(get_db)):
    """Datos para gráficos de evolución"""
    from sqlalchemy import func
    
    fecha_desde = date.today() - timedelta(weeks=semanas)
    
    # Ventas por día
    ventas_diarias = db.query(
        VentasDiarias.fecha,
        VentasDiarias.total_ventas,
        VentasDiarias.total_pedidos
    ).filter(
        VentasDiarias.sucursal_id == sucursal_id,
        VentasDiarias.fecha >= fecha_desde
    ).order_by(VentasDiarias.fecha).all()
    
    # Merma por día
    produccion_diaria = db.query(
        ProduccionDiaria.fecha,
        ProduccionDiaria.peso_crudo_total,
        ProduccionDiaria.peso_cocido_total
    ).filter(
        ProduccionDiaria.sucursal_id == sucursal_id,
        ProduccionDiaria.fecha >= fecha_desde
    ).order_by(ProduccionDiaria.fecha).all()
    
    return {
        "ventas": [
            {
                "fecha": v.fecha.isoformat(),
                "monto": float(v.total_ventas),
                "ticket": float(v.total_ventas / v.total_pedidos) if v.total_pedidos else 0
            } for v in ventas_diarias
        ],
        "merma": [
            {
                "fecha": p.fecha.isoformat(),
                "pct": float((p.peso_crudo_total - p.peso_cocido_total) / p.peso_crudo_total * 100) if p.peso_crudo_total else 0
            } for p in produccion_diaria
        ]
    }


@router.get("/comparativo-canales")
def get_comparativo_canales(sucursal_id: str, dias: int = 30, db: Session = Depends(get_db)):
    """Comparación de ventas por canal"""
    from sqlalchemy import func
    
    fecha_desde = date.today() - timedelta(days=dias)
    
    totals = db.query(
        func.sum(VentasDiarias.ventas_rappi).label("rappi"),
        func.sum(VentasDiarias.ventas_whatsapp).label("whatsapp"),
        func.sum(VentasDiarias.ventas_local).label("local"),
        func.sum(VentasDiarias.total_ventas).label("total")
    ).filter(
        VentasDiarias.sucursal_id == sucursal_id,
        VentasDiarias.fecha >= fecha_desde
    ).first()
    
    total = float(totals.total) if totals.total else 1
    
    return {
        "rappi": {
            "monto": float(totals.rappi) if totals.rappi else 0,
            "porcentaje": float(totals.rappi / total * 100) if totals.rappi else 0
        },
        "whatsapp": {
            "monto": float(totals.whatsapp) if totals.whatsapp else 0,
            "porcentaje": float(totals.whatsapp / total * 100) if totals.whatsapp else 0
        },
        "local": {
            "monto": float(totals.local) if totals.local else 0,
            "porcentaje": float(totals.local / total * 100) if totals.local else 0
        }
    }
