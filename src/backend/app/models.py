from sqlalchemy import Column, String, Date, DateTime, Integer, Numeric, Boolean, ForeignKey, Text, Enum
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
import uuid

from app.database import Base


class Sucursal(Base):
    __tablename__ = "sucursales"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nombre = Column(String(100), nullable=False)
    direccion = Column(Text)
    telefono = Column(String(20))
    email = Column(String(100))
    activa = Column(Boolean, default=True)
    config = Column(JSONB, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ProduccionDiaria(Base):
    __tablename__ = "produccion_diaria"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sucursal_id = Column(UUID(as_uuid=True), ForeignKey("sucursales.id"))
    fecha = Column(Date, nullable=False)
    dia_semana = Column(Integer, nullable=False)
    
    pollos_preparados = Column(Integer, default=0)
    pollos_vendidos = Column(Integer, default=0)
    pollos_sobrantes = Column(Integer, default=0)
    
    peso_crudo_total = Column(Numeric(8, 3), default=0)
    peso_cocido_total = Column(Numeric(8, 3), default=0)
    
    tiempo_horno_minutos = Column(Integer, default=0)
    temperatura_horno = Column(Numeric(5, 2))
    gas_consumido_estimado = Column(Numeric(8, 2), default=0)
    
    notas = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class VentasDiarias(Base):
    __tablename__ = "ventas_diarias"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sucursal_id = Column(UUID(as_uuid=True), ForeignKey("sucursales.id"))
    fecha = Column(Date, nullable=False)
    dia_semana = Column(Integer, nullable=False)
    
    total_ventas = Column(Numeric(12, 2), default=0)
    ventas_rappi = Column(Numeric(12, 2), default=0)
    ventas_whatsapp = Column(Numeric(12, 2), default=0)
    ventas_local = Column(Numeric(12, 2), default=0)
    ventas_otros = Column(Numeric(12, 2), default=0)
    
    total_pedidos = Column(Integer, default=0)
    combos_vendidos = Column(Integer, default=0)
    pollos_sueltos_vendidos = Column(Integer, default=0)
    guarniciones_vendidas = Column(Integer, default=0)
    bebidas_vendidas = Column(Integer, default=0)
    
    notas = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class FinanzasDiarias(Base):
    __tablename__ = "finanzas_diarias"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sucursal_id = Column(UUID(as_uuid=True), ForeignKey("sucursales.id"))
    fecha = Column(Date, nullable=False)
    
    ingresos_brutos = Column(Numeric(12, 2), default=0)
    ingresos_rappi = Column(Numeric(12, 2), default=0)
    ingresos_directos = Column(Numeric(12, 2), default=0)
    
    costo_pollo = Column(Numeric(10, 2), default=0)
    costo_gas = Column(Numeric(10, 2), default=0)
    costo_insumos = Column(Numeric(10, 2), default=0)
    costo_comisiones = Column(Numeric(10, 2), default=0)
    
    costo_alquiler = Column(Numeric(10, 2), default=0)
    costo_servicios = Column(Numeric(10, 2), default=0)
    costo_laboral = Column(Numeric(10, 2), default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class Empleado(Base):
    __tablename__ = "empleados"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sucursal_id = Column(UUID(as_uuid=True), ForeignKey("sucursales.id"))
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100), nullable=False)
    dni = Column(String(20), unique=True)
    telefono = Column(String(20))
    email = Column(String(100))
    rol = Column(String(50), nullable=False)
    sueldo_mensual = Column(Numeric(10, 2))
    fecha_ingreso = Column(Date, nullable=False)
    activo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ChecklistDiario(Base):
    __tablename__ = "checklists_diarios"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sucursal_id = Column(UUID(as_uuid=True), ForeignKey("sucursales.id"))
    empleado_id = Column(UUID(as_uuid=True), ForeignKey("empleados.id"))
    fecha = Column(Date, nullable=False)
    turno = Column(String(10))
    
    apertura_horno_limpio = Column(Boolean, default=False)
    apertura_pollo_temperatura = Column(Boolean, default=False)
    apertura_guarniciones_listas = Column(Boolean, default=False)
    apertura_baño_limpio = Column(Boolean, default=False)
    apertura_cajon_cambio = Column(Boolean, default=False)
    
    cierre_horno_apagado = Column(Boolean, default=False)
    cierre_sobrantes_refrigerados = Column(Boolean, default=False)
    cierre_caja_contada = Column(Boolean, default=False)
    cierre_local_limpio = Column(Boolean, default=False)
    cierre_puertas_cerradas = Column(Boolean, default=False)
    
    llegada_puntual = Column(Boolean, default=False)
    hora_llegada = Column(String(5))
    hora_esperada = Column(String(5))
    
    errores_operativos = Column(Integer, default=0)
    feedback_negativo = Column(Integer, default=0)
    observaciones = Column(Text)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
