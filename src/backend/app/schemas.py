from pydantic import BaseModel
from typing import Optional
from datetime import date
from decimal import Decimal


# Producción schemas
class ProduccionBase(BaseModel):
    sucursal_id: str
    fecha: date
    pollos_preparados: int = 0
    pollos_vendidos: int = 0
    pollos_sobrantes: int = 0
    peso_crudo_total: Decimal = Decimal("0")
    peso_cocido_total: Decimal = Decimal("0")
    tiempo_horno_minutos: int = 0
    temperatura_horno: Optional[Decimal] = None
    gas_consumido_estimado: Decimal = Decimal("0")
    notas: Optional[str] = None


class ProduccionCreate(ProduccionBase):
    pass


class ProduccionResponse(ProduccionBase):
    id: str
    dia_semana: int
    merma_kg: Optional[Decimal]
    merma_porcentaje: Optional[Decimal]
    alerta_merma: bool
    
    class Config:
        from_attributes = True


class ProduccionStats(BaseModel):
    merma_promedio: float
    tiempo_horno_promedio: float
    total_pollos: int
    gas_promedio: float


# Ventas schemas
class VentasBase(BaseModel):
    sucursal_id: str
    fecha: date
    total_ventas: Decimal = Decimal("0")
    ventas_rappi: Decimal = Decimal("0")
    ventas_whatsapp: Decimal = Decimal("0")
    ventas_local: Decimal = Decimal("0")
    ventas_otros: Decimal = Decimal("0")
    total_pedidos: int = 0
    combos_vendidos: int = 0
    pollos_sueltos_vendidos: int = 0
    guarniciones_vendidas: int = 0
    bebidas_vendidas: int = 0
    notas: Optional[str] = None


class VentasCreate(VentasBase):
    pass


class VentasResponse(VentasBase):
    id: str
    dia_semana: int
    ticket_promedio: Optional[Decimal]
    porcentaje_venta_directa: Optional[Decimal]
    porcentaje_rappi: Optional[Decimal]
    alerta_ticket_bajo: bool
    alerta_dependencia_rappi: bool
    
    class Config:
        from_attributes = True


class VentasStats(BaseModel):
    total_ventas: float
    ticket_promedio: float
    total_pedidos: int
    porcentaje_rappi: float
    porcentaje_whatsapp: float
    porcentaje_local: float


# Finanzas schemas
class FinanzasBase(BaseModel):
    sucursal_id: str
    fecha: date
    ingresos_brutos: Decimal = Decimal("0")
    ingresos_rappi: Decimal = Decimal("0")
    ingresos_directos: Decimal = Decimal("0")
    costo_pollo: Decimal = Decimal("0")
    costo_gas: Decimal = Decimal("0")
    costo_insumos: Decimal = Decimal("0")
    costo_comisiones: Decimal = Decimal("0")
    costo_alquiler: Decimal = Decimal("0")
    costo_servicios: Decimal = Decimal("0")
    costo_laboral: Decimal = Decimal("0")


class FinanzasCreate(FinanzasBase):
    pass


class FinanzasResponse(FinanzasBase):
    id: str
    margen_bruto: Optional[Decimal]
    margen_bruto_porcentaje: Optional[Decimal]
    margen_neto: Optional[Decimal]
    margen_neto_porcentaje: Optional[Decimal]
    food_cost_porcentaje: Optional[Decimal]
    costo_laboral_porcentaje: Optional[Decimal]
    alerta_margen_bajo: bool
    
    class Config:
        from_attributes = True


class FinanzasStats(BaseModel):
    ingresos_totales: float
    costos_variables: float
    costos_fijos: float
    margen_bruto: float
    margen_neto: float
    margen_bruto_pct: float
    margen_neto_pct: float
    food_cost_pct: float
