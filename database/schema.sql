-- RotoSmart Database Schema
-- Sistema de gestión para rotisería
-- PostgreSQL 15+

-- ============================================
-- EXTENSIONES
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Para búsquedas textuales

-- ============================================
-- TABLAS DE CONFIGURACIÓN
-- ============================================

-- Unidades de negocio (por si se escala a múltiples sucursales)
CREATE TABLE sucursales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT,
    telefono VARCHAR(20),
    email VARCHAR(100),
    activa BOOLEAN DEFAULT true,
    config JSONB DEFAULT '{}', -- Configuración específica de la sucursal
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Productos del menú
CREATE TABLE productos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    codigo VARCHAR(20) UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL CHECK (categoria IN ('pollo', 'combo', 'guarnicion', 'bebida', 'otro')),
    precio_venta DECIMAL(10,2) NOT NULL,
    costo_estimado DECIMAL(10,2),
    es_activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Empleados
CREATE TABLE empleados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE,
    telefono VARCHAR(20),
    email VARCHAR(100),
    rol VARCHAR(50) NOT NULL CHECK (rol IN ('encargado', 'cocinero', 'cajero', 'repartidor', 'limpieza')),
    sueldo_mensual DECIMAL(10,2),
    fecha_ingreso DATE NOT NULL,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MÓDULO 1: PRODUCCIÓN
-- ============================================

CREATE TABLE produccion_diaria (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    fecha DATE NOT NULL,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6), -- 0=domingo
    
    -- Cantidades
    pollos_preparados INTEGER NOT NULL DEFAULT 0,
    pollos_vendidos INTEGER DEFAULT 0,
    pollos_sobrantes INTEGER DEFAULT 0,
    
    -- Pesos (en kg)
    peso_crudo_total DECIMAL(8,3) DEFAULT 0, -- Peso total de pollos en crudo
    peso_cocido_total DECIMAL(8,3) DEFAULT 0, -- Peso total después de cocción
    peso_promedio_crudo DECIMAL(6,3) GENERATED ALWAYS AS (
        CASE WHEN pollos_preparados > 0 THEN peso_crudo_total / pollos_preparados ELSE 0 END
    ) STORED,
    peso_promedio_cocido DECIMAL(6,3) GENERATED ALWAYS AS (
        CASE WHEN pollos_preparados > 0 THEN peso_cocido_total / pollos_preparados ELSE 0 END
    ) STORED,
    
    -- Métricas calculadas
    merma_kg DECIMAL(8,3) GENERATED ALWAYS AS (peso_crudo_total - peso_cocido_total) STORED,
    merma_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN peso_crudo_total > 0 
            THEN ((peso_crudo_total - peso_cocido_total) / peso_crudo_total) * 100 
            ELSE 0 
        END
    ) STORED,
    
    -- Horno
    tiempo_horno_minutos INTEGER DEFAULT 0,
    temperatura_horno DECIMAL(5,2),
    gas_consumido_estimado DECIMAL(8,2) DEFAULT 0,
    
    -- Observaciones
    notas TEXT,
    alerta_merma BOOLEAN GENERATED ALWAYS AS (
        CASE WHEN (peso_crudo_total - peso_cocido_total) / NULLIF(peso_crudo_total, 0) * 100 > 32 
            THEN true 
            ELSE false 
        END
    ) STORED,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(sucursal_id, fecha)
);

-- Sugerencias de producción (generadas por IA o reglas)
CREATE TABLE sugerencias_produccion (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    fecha_sugerencia DATE NOT NULL,
    fecha_referencia DATE NOT NULL, -- Para qué día es la sugerencia
    pollos_sugeridos INTEGER NOT NULL,
    confianza DECIMAL(4,2), -- 0.00 a 1.00
    metodo VARCHAR(20) CHECK (metodo IN ('promedio_3_dias', 'regresion', 'manual')),
    datos_utilizados JSONB, -- Historial usado para calcular
    aplicada BOOLEAN DEFAULT false,
    resultado_evaluacion JSONB, -- Cuánto se vendió realmente vs sugerido
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MÓDULO 2: VENTAS
-- ============================================

CREATE TABLE ventas_diarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    fecha DATE NOT NULL,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
    
    -- Totales por canal
    total_ventas DECIMAL(12,2) NOT NULL DEFAULT 0,
    ventas_rappi DECIMAL(12,2) DEFAULT 0,
    ventas_whatsapp DECIMAL(12,2) DEFAULT 0,
    ventas_local DECIMAL(12,2) DEFAULT 0,
    ventas_otros DECIMAL(12,2) DEFAULT 0,
    
    -- Cantidades
    total_pedidos INTEGER DEFAULT 0,
    combos_vendidos INTEGER DEFAULT 0,
    pollos_sueltos_vendidos INTEGER DEFAULT 0,
    guarniciones_vendidas INTEGER DEFAULT 0,
    bebidas_vendidas INTEGER DEFAULT 0,
    
    -- Métricas calculadas
    ticket_promedio DECIMAL(10,2) GENERATED ALWAYS AS (
        CASE WHEN total_pedidos > 0 THEN total_ventas / total_pedidos ELSE 0 END
    ) STORED,
    porcentaje_venta_directa DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN total_ventas > 0 THEN (ventas_whatsapp / total_ventas) * 100 ELSE 0 END
    ) STORED,
    porcentaje_rappi DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN total_ventas > 0 THEN (ventas_rappi / total_ventas) * 100 ELSE 0 END
    ) STORED,
    
    -- Comisiones estimadas
    comision_rappi_estimada DECIMAL(10,2) GENERATED ALWAYS AS (ventas_rappi * 0.28) STORED,
    
    -- Alertas
    alerta_ticket_bajo BOOLEAN GENERATED ALWAYS AS (
        CASE WHEN total_pedidos > 0 AND (total_ventas / total_pedidos) < 25000 
            THEN true 
            ELSE false 
        END
    ) STORED,
    alerta_dependencia_rappi BOOLEAN GENERATED ALWAYS AS (
        CASE WHEN total_ventas > 0 AND (ventas_rappi / total_ventas) > 0.50 
            THEN true 
            ELSE false 
        END
    ) STORED,
    
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(sucursal_id, fecha)
);

-- Detalle de ventas por producto (opcional para análisis detallado)
CREATE TABLE ventas_detalle (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venta_diaria_id UUID REFERENCES ventas_diarias(id) ON DELETE CASCADE,
    producto_id UUID REFERENCES productos(id),
    cantidad INTEGER NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    total_linea DECIMAL(10,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
    canal VARCHAR(20) CHECK (canal IN ('rappi', 'whatsapp', 'local', 'otro')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MÓDULO 3: INVENTARIO
-- ============================================

CREATE TABLE inventario_semanal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    semana_inicio DATE NOT NULL, -- Lunes de la semana
    semana_numero INTEGER NOT NULL,
    año INTEGER NOT NULL,
    
    -- Stock de pollo
    stock_inicial_pollo_kg DECIMAL(8,3) DEFAULT 0,
    compras_semana_kg DECIMAL(8,3) DEFAULT 0,
    consumo_real_kg DECIMAL(8,3) DEFAULT 0,
    stock_final_pollo_kg DECIMAL(8,3) DEFAULT 0,
    
    -- Consumo teórico (calculado de producción)
    consumo_teorico_kg DECIMAL(8,3) DEFAULT 0,
    
    -- Diferencias
    diferencia_kg DECIMAL(8,3) GENERATED ALWAYS AS (consumo_real_kg - consumo_teorico_kg) STORED,
    diferencia_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN consumo_teorico_kg > 0 
            THEN ((consumo_real_kg - consumo_teorico_kg) / consumo_teorico_kg) * 100 
            ELSE 0 
        END
    ) STORED,
    
    -- Alerta
    alerta_diferencia BOOLEAN GENERATED ALWAYS AS (
        CASE WHEN consumo_teorico_kg > 0 
            AND ABS((consumo_real_kg - consumo_teorico_kg) / consumo_teorico_kg) > 0.05 
            THEN true 
            ELSE false 
        END
    ) STORED,
    
    -- Costos
    costo_kilo_pollo DECIMAL(8,2) DEFAULT 0,
    costo_total_compras DECIMAL(10,2) GENERATED ALWAYS AS (compras_semana_kg * costo_kilo_pollo) STORED,
    
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(sucursal_id, semana_inicio)
);

-- Proveedores
CREATE TABLE proveedores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    nombre VARCHAR(100) NOT NULL,
    contacto VARCHAR(100),
    telefono VARCHAR(20),
    email VARCHAR(100),
    producto_principal VARCHAR(50),
    precio_referencia DECIMAL(8,2),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Órdenes de compra
CREATE TABLE ordenes_compra (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    proveedor_id UUID REFERENCES proveedores(id),
    fecha DATE NOT NULL,
    producto VARCHAR(50) NOT NULL,
    cantidad_kg DECIMAL(8,3) NOT NULL,
    precio_kg DECIMAL(8,2) NOT NULL,
    total DECIMAL(10,2) GENERATED ALWAYS AS (cantidad_kg * precio_kg) STORED,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'recibido', 'cancelado')),
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MÓDULO 4: FINANZAS
-- ============================================

CREATE TABLE finanzas_diarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    fecha DATE NOT NULL,
    
    -- Ingresos
    ingresos_brutos DECIMAL(12,2) DEFAULT 0,
    ingresos_rappi DECIMAL(12,2) DEFAULT 0,
    ingresos_directos DECIMAL(12,2) DEFAULT 0,
    
    -- Costos variables
    costo_pollo DECIMAL(10,2) DEFAULT 0,
    costo_gas DECIMAL(10,2) DEFAULT 0,
    costo_insumos DECIMAL(10,2) DEFAULT 0,
    costo_comisiones DECIMAL(10,2) DEFAULT 0, -- Comisiones Rappi, etc
    costos_variables_total DECIMAL(10,2) GENERATED ALWAYS AS (
        costo_pollo + costo_gas + costo_insumos + costo_comisiones
    ) STORED,
    
    -- Costos fijos (distribuidos diariamente)
    costo_alquiler DECIMAL(10,2) DEFAULT 0,
    costo_servicios DECIMAL(10,2) DEFAULT 0,
    costo_laboral DECIMAL(10,2) DEFAULT 0,
    costos_fijos_total DECIMAL(10,2) GENERATED ALWAYS AS (
        costo_alquiler + costo_servicios + costo_laboral
    ) STORED,
    
    -- Totales
    costos_totales DECIMAL(10,2) GENERATED ALWAYS AS (
        costo_pollo + costo_gas + costo_insumos + costo_comisiones + 
        costo_alquiler + costo_servicios + costo_laboral
    ) STORED,
    
    -- Márgenes
    margen_bruto DECIMAL(10,2) GENERATED ALWAYS AS (
        ingresos_brutos - (costo_pollo + costo_gas + costo_insumos + costo_comisiones)
    ) STORED,
    margen_bruto_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN ingresos_brutos > 0 
            THEN ((ingresos_brutos - (costo_pollo + costo_gas + costo_insumos + costo_comisiones)) / ingresos_brutos) * 100 
            ELSE 0 
        END
    ) STORED,
    
    margen_neto DECIMAL(10,2) GENERATED ALWAYS AS (
        ingresos_brutos - costos_totales
    ) STORED,
    margen_neto_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN ingresos_brutos > 0 
            THEN ((ingresos_brutos - costos_totales) / ingresos_brutos) * 100 
            ELSE 0 
        END
    ) STORED,
    
    -- KPIs
    food_cost_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN ingresos_brutos > 0 THEN (costo_pollo / ingresos_brutos) * 100 ELSE 0 END
    ) STORED,
    costo_laboral_porcentaje DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN ingresos_brutos > 0 THEN (costo_laboral / ingresos_brutos) * 100 ELSE 0 END
    ) STORED,
    
    -- Alertas
    alerta_margen_bajo BOOLEAN GENERATED ALWAYS AS (
        CASE WHEN ingresos_brutos > 0 
            AND ((ingresos_brutos - costos_totales) / ingresos_brutos) < 0.18 
            THEN true 
            ELSE false 
        END
    ) STORED,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(sucursal_id, fecha)
);

-- Configuración de costos fijos mensuales
CREATE TABLE costos_fijos_mensuales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    año INTEGER NOT NULL,
    mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
    alquiler DECIMAL(10,2) DEFAULT 0,
    servicios DECIMAL(10,2) DEFAULT 0, -- Luz, agua, gas, internet
    sueldos_fijos DECIMAL(10,2) DEFAULT 0,
    otros DECIMAL(10,2) DEFAULT 0,
    total_mensual DECIMAL(10,2) GENERATED ALWAYS AS (alquiler + servicios + sueldos_fijos + otros) STORED,
    total_diario DECIMAL(10,2) GENERATED ALWAYS AS ((alquiler + servicios + sueldos_fijos + otros) / 30) STORED,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(sucursal_id, año, mes)
);

-- ============================================
-- MÓDULO 5: PERSONAS
-- ============================================

CREATE TABLE checklists_diarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    empleado_id UUID REFERENCES empleados(id),
    fecha DATE NOT NULL,
    turno VARCHAR(10) CHECK (turno IN ('mañana', 'tarde', 'noche')),
    
    -- Checklist apertura
    apertura_horno_limpio BOOLEAN DEFAULT false,
    apertura_pollo_temperatura BOOLEAN DEFAULT false,
    apertura_guarniciones_listas BOOLEAN DEFAULT false,
    apertura_baño_limpio BOOLEAN DEFAULT false,
    apertura_cajon_cambio BOOLEAN DEFAULT false,
    apertura_completo BOOLEAN GENERATED ALWAYS AS (
        apertura_horno_limpio AND apertura_pollo_temperatura AND 
        apertura_guarniciones_listas AND apertura_baño_limpio AND apertura_cajon_cambio
    ) STORED,
    
    -- Checklist cierre
    cierre_horno_apagado BOOLEAN DEFAULT false,
    cierre_sobrantes_refrigerados BOOLEAN DEFAULT false,
    cierre_caja_contada BOOLEAN DEFAULT false,
    cierre_local_limpio BOOLEAN DEFAULT false,
    cierre_puertas_cerradas BOOLEAN DEFAULT false,
    cierre_completo BOOLEAN GENERATED ALWAYS AS (
        cierre_horno_apagado AND cierre_sobrantes_refrigerados AND 
        cierre_caja_contada AND cierre_local_limpio AND cierre_puertas_cerradas
    ) STORED,
    
    -- Llegada
    llegada_puntual BOOLEAN DEFAULT false,
    hora_llegada TIME,
    hora_esperada TIME,
    
    -- Errores y feedback
    errores_operativos INTEGER DEFAULT 0,
    feedback_negativo INTEGER DEFAULT 0,
    observaciones TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(sucursal_id, empleado_id, fecha, turno)
);

-- Turnos programados
CREATE TABLE turnos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sucursal_id UUID REFERENCES sucursales(id),
    empleado_id UUID REFERENCES empleados(id),
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    tipo_turno VARCHAR(20) CHECK (tipo_turno IN ('regular', 'extra', 'feriado')),
    confirmado BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VISTAS PARA ANÁLISIS
-- ============================================

-- Vista consolidada diaria
CREATE VIEW vista_diaria_consolidada AS
SELECT 
    p.fecha,
    p.sucursal_id,
    p.dia_semana,
    -- Producción
    p.pollos_preparados,
    p.pollos_vendidos,
    p.merma_porcentaje,
    p.alerta_merma,
    -- Ventas
    v.total_ventas,
    v.ventas_rappi,
    v.ventas_whatsapp,
    v.ventas_local,
    v.ticket_promedio,
    v.total_pedidos,
    v.alerta_ticket_bajo,
    v.alerta_dependencia_rappi,
    v.porcentaje_venta_directa,
    -- Finanzas
    f.margen_bruto_porcentaje,
    f.margen_neto_porcentaje,
    f.food_cost_porcentaje,
    f.costo_laboral_porcentaje,
    f.alerta_margen_bajo
FROM produccion_diaria p
LEFT JOIN ventas_diarias v ON p.sucursal_id = v.sucursal_id AND p.fecha = v.fecha
LEFT JOIN finanzas_diarias f ON p.sucursal_id = f.sucursal_id AND p.fecha = f.fecha;

-- Vista semanal resumen
CREATE VIEW vista_semanal_resumen AS
SELECT 
    DATE_TRUNC('week', fecha) as semana,
    sucursal_id,
    COUNT(DISTINCT fecha) as dias_operativos,
    SUM(total_ventas) as total_ventas_semana,
    AVG(ticket_promedio) as ticket_promedio_semana,
    AVG(merma_porcentaje) as merma_promedio,
    AVG(margen_neto_porcentaje) as margen_promedio,
    SUM(pollos_vendidos) as total_pollos_vendidos,
    AVG(porcentaje_venta_directa) as venta_directa_promedio
FROM vista_diaria_consolidada
GROUP BY DATE_TRUNC('week', fecha), sucursal_id;

-- ============================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================

CREATE INDEX idx_produccion_fecha ON produccion_diaria(sucursal_id, fecha DESC);
CREATE INDEX idx_produccion_merma ON produccion_diaria(alerta_merma) WHERE alerta_merma = true;
CREATE INDEX idx_ventas_fecha ON ventas_diarias(sucursal_id, fecha DESC);
CREATE INDEX idx_ventas_ticket ON ventas_diarias(alerta_ticket_bajo) WHERE alerta_ticket_bajo = true;
CREATE INDEX idx_finanzas_fecha ON finanzas_diarias(sucursal_id, fecha DESC);
CREATE INDEX idx_finanzas_margen ON finanzas_diarias(alerta_margen_bajo) WHERE alerta_margen_bajo = true;
CREATE INDEX idx_inventario_semana ON inventario_semanal(sucursal_id, semana_inicio DESC);

-- ============================================
-- FUNCIONES ÚTILES
-- ============================================

-- Función para calcular sugerencia de producción
CREATE OR REPLACE FUNCTION calcular_sugerencia_produccion(
    p_sucursal_id UUID,
    p_fecha DATE
) RETURNS INTEGER AS $$
DECLARE
    v_dia_semana INTEGER;
    v_promedio DECIMAL(10,2);
    v_sugerencia INTEGER;
BEGIN
    v_dia_semana := EXTRACT(DOW FROM p_fecha);
    
    -- Promedio de pollos vendidos los últimos 3 días iguales
    SELECT AVG(pollos_vendidos) INTO v_promedio
    FROM produccion_diaria
    WHERE sucursal_id = p_sucursal_id
        AND dia_semana = v_dia_semana
        AND fecha < p_fecha
    ORDER BY fecha DESC
    LIMIT 3;
    
    -- Aplicar buffer del 10%
    v_sugerencia := CEIL(COALESCE(v_promedio, 0) * 1.10)::INTEGER;
    
    RETURN v_sugerencia;
END;
$$ LANGUAGE plpgsql;

-- Función para verificar alertas del día
CREATE OR REPLACE FUNCTION obtener_alertas_dia(
    p_sucursal_id UUID,
    p_fecha DATE
) RETURNS TABLE(
    tipo VARCHAR(50),
    mensaje TEXT,
    severidad VARCHAR(20)
) AS $$
BEGIN
    -- Alerta de merma
    RETURN QUERY
    SELECT 
        'MERMA'::VARCHAR(50),
        'Merma del ' || merma_porcentaje || '% supera el 32%'::TEXT,
        'ALTA'::VARCHAR(20)
    FROM produccion_diaria
    WHERE sucursal_id = p_sucursal_id 
        AND fecha = p_fecha 
        AND alerta_merma = true;
    
    -- Alerta de ticket bajo
    RETURN QUERY
    SELECT 
        'TICKET'::VARCHAR(50),
        'Ticket promedio $' || ticket_promedio || ' está por debajo de $25.000'::TEXT,
        'MEDIA'::VARCHAR(20)
    FROM ventas_diarias
    WHERE sucursal_id = p_sucursal_id 
        AND fecha = p_fecha 
        AND alerta_ticket_bajo = true;
    
    -- Alerta de dependencia Rappi
    RETURN QUERY
    SELECT 
        'CANAL'::VARCHAR(50),
        'El ' || porcentaje_rappi || '% de ventas proviene de Rappi (dependencia alta)'::TEXT,
        'MEDIA'::VARCHAR(20)
    FROM ventas_diarias
    WHERE sucursal_id = p_sucursal_id 
        AND fecha = p_fecha 
        AND alerta_dependencia_rappi = true;
    
    -- Alerta de margen bajo
    RETURN QUERY
    SELECT 
        'MARGEN'::VARCHAR(50),
        'Margen neto del ' || margen_neto_porcentaje || '% está por debajo del 18%'::TEXT,
        'ALTA'::VARCHAR(20)
    FROM finanzas_diarias
    WHERE sucursal_id = p_sucursal_id 
        AND fecha = p_fecha 
        AND alerta_margen_bajo = true;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar sucursal por defecto
INSERT INTO sucursales (nombre, direccion, config) VALUES 
    ('Rotisería Principal', 'Calle Principal 123', '{"horario_apertura": "10:00", "horario_cierre": "22:00"}');

-- Insertar productos de ejemplo
INSERT INTO productos (sucursal_id, codigo, nombre, categoria, precio_venta, costo_estimado) VALUES
    ((SELECT id FROM sucursales LIMIT 1), 'POL001', '1/2 Pollo', 'pollo', 15000, 6000),
    ((SELECT id FROM sucursales LIMIT 1), 'POL002', 'Pollo Entero', 'pollo', 28000, 11000),
    ((SELECT id FROM sucursales LIMIT 1), 'COM001', 'Combo Familiar', 'combo', 45000, 18000),
    ((SELECT id FROM sucursales LIMIT 1), 'GUA001', 'Papas Fritas', 'guarnicion', 8000, 2000),
    ((SELECT id FROM sucursales LIMIT 1), 'BEB001', 'Coca Cola 1.5L', 'bebida', 5000, 2500);

-- ============================================
-- TRIGGERS PARA ACTUALIZACIÓN AUTOMÁTICA
-- ============================================

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_produccion_updated_at BEFORE UPDATE ON produccion_diaria 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ventas_updated_at BEFORE UPDATE ON ventas_diarias 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inventario_updated_at BEFORE UPDATE ON inventario_semanal 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_finanzas_updated_at BEFORE UPDATE ON finanzas_diarias 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_checklists_updated_at BEFORE UPDATE ON checklists_diarios 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
