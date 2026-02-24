-- RotiSmart Database Schema
-- PostgreSQL - Sistema de gestión para rotisería

-- ============================================
-- MÓDULO PRODUCCIÓN
-- ============================================

CREATE TABLE produccion_diaria (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL UNIQUE,
    dia_semana VARCHAR(20) NOT NULL,
    
    -- Cantidades
    pollos_preparados INTEGER NOT NULL,
    pollos_vendidos INTEGER NOT NULL DEFAULT 0,
    pollos_sobrantes INTEGER NOT NULL DEFAULT 0,
    
    -- Pesos
    peso_crudo_total DECIMAL(10,2) NOT NULL, -- kg
    peso_cocido_total DECIMAL(10,2) NOT NULL, -- kg
    peso_promedio_crudo DECIMAL(6,2), -- kg por pollo
    peso_promedio_cocido DECIMAL(6,2), -- kg por pollo
    
    -- Métricas
    merma_kg DECIMAL(10,2),
    merma_porcentaje DECIMAL(5,2),
    merma_alerta BOOLEAN DEFAULT FALSE,
    
    -- Recursos
    tiempo_horno_minutos INTEGER,
    gas_consumido_estimado DECIMAL(10,2),
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT check_merma CHECK (merma_porcentaje BETWEEN 0 AND 100),
    CONSTRAINT check_pesos CHECK (peso_crudo_total >= peso_cocido_total)
);

-- Trigger para calcular merma automáticamente
CREATE OR REPLACE FUNCTION calcular_merma()
RETURNS TRIGGER AS $$
BEGIN
    NEW.merma_kg = NEW.peso_crudo_total - NEW.peso_cocido_total;
    NEW.merma_porcentaje = (NEW.merma_kg / NEW.peso_crudo_total) * 100;
    NEW.merma_alerta = NEW.merma_porcentaje > 32;
    NEW.peso_promedio_crudo = NEW.peso_crudo_total / NEW.pollos_preparados;
    NEW.peso_promedio_cocido = NEW.peso_cocido_total / NEW.pollos_vendidos;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calcular_merma
    BEFORE INSERT OR UPDATE ON produccion_diaria
    FOR EACH ROW EXECUTE FUNCTION calcular_merma();

-- ============================================
-- MÓDULO VENTAS
-- ============================================

CREATE TABLE ventas_diarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL UNIQUE,
    
    -- Totales
    total_ventas DECIMAL(12,2) NOT NULL,
    total_pedidos INTEGER NOT NULL,
    ticket_promedio DECIMAL(10,2),
    
    -- Por canal
    ventas_rappi DECIMAL(12,2) DEFAULT 0,
    ventas_whatsapp DECIMAL(12,2) DEFAULT 0,
    ventas_local DECIMAL(12,2) DEFAULT 0,
    
    -- Porcentajes
    porcentaje_rappi DECIMAL(5,2),
    porcentaje_whatsapp DECIMAL(5,2),
    porcentaje_local DECIMAL(5,2),
    
    -- Productos
    combos_vendidos INTEGER DEFAULT 0,
    pollos_sueltos_vendidos INTEGER DEFAULT 0,
    guarniciones_vendidas INTEGER DEFAULT 0,
    bebidas_vendidas INTEGER DEFAULT 0,
    
    -- Comisiones
    comision_rappi DECIMAL(12,2),
    comision_porcentaje DECIMAL(5,2) DEFAULT 28.0,
    
    -- Alertas
    ticket_bajo_alerta BOOLEAN DEFAULT FALSE,
    dependencia_rappi_alerta BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger para calcular métricas automáticamente
CREATE OR REPLACE FUNCTION calcular_ventas()
RETURNS TRIGGER AS $$
BEGIN
    -- Ticket promedio
    NEW.ticket_promedio = NEW.total_ventas / NEW.total_pedidos;
    
    -- Porcentajes por canal
    NEW.porcentaje_rappi = (NEW.ventas_rappi / NEW.total_ventas) * 100;
    NEW.porcentaje_whatsapp = (NEW.ventas_whatsapp / NEW.total_ventas) * 100;
    NEW.porcentaje_local = (NEW.ventas_local / NEW.total_ventas) * 100;
    
    -- Comisión Rappi
    NEW.comision_rappi = NEW.ventas_rappi * (NEW.comision_porcentaje / 100);
    
    -- Alertas
    NEW.ticket_bajo_alerta = NEW.ticket_promedio < 25000;
    NEW.dependencia_rappi_alerta = NEW.porcentaje_rappi > 50;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calcular_ventas
    BEFORE INSERT OR UPDATE ON ventas_diarias
    FOR EACH ROW EXECUTE FUNCTION calcular_ventas();

-- ============================================
-- MÓDULO INVENTARIO
-- ============================================

CREATE TABLE inventario_semanal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    semana_inicio DATE NOT NULL,
    semana_fin DATE NOT NULL,
    
    -- Stock
    stock_inicial_kg DECIMAL(10,2) NOT NULL,
    compras_semana_kg DECIMAL(10,2) NOT NULL,
    consumo_real_kg DECIMAL(10,2) NOT NULL,
    stock_final_kg DECIMAL(10,2) NOT NULL,
    
    -- Control
    consumo_teorico_kg DECIMAL(10,2),
    diferencia_kg DECIMAL(10,2),
    diferencia_porcentaje DECIMAL(5,2),
    alerta_robo_perdida BOOLEAN DEFAULT FALSE,
    
    -- Costos
    costo_kg DECIMAL(10,2),
    costo_total_semana DECIMAL(12,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_semana UNIQUE(semana_inicio)
);

-- ============================================
-- MÓDULO FINANZAS
-- ============================================

CREATE TABLE finanzas_diarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL UNIQUE,
    
    -- Ingresos
    ingresos_brutos DECIMAL(12,2) NOT NULL,
    
    -- Costos
    costo_materia_prima DECIMAL(12,2),
    costo_gas DECIMAL(10,2),
    costo_insumos DECIMAL(10,2),
    costo_variable_total DECIMAL(12,2),
    
    -- Comisiones
    comision_rappi DECIMAL(12,2),
    
    -- Margenes
    margen_bruto DECIMAL(12,2),
    margen_bruto_porcentaje DECIMAL(5,2),
    
    -- Costos fijos (proporción diaria)
    costo_laboral DECIMAL(12,2),
    costos_fijos DECIMAL(12,2),
    
    -- Resultado
    margen_neto DECIMAL(12,2),
    margen_neto_porcentaje DECIMAL(5,2),
    
    -- KPIs
    food_cost_porcentaje DECIMAL(5,2),
    costo_laboral_porcentaje DECIMAL(5,2),
    
    -- Alertas
    margen_bajo_alerta BOOLEAN DEFAULT FALSE,
    food_cost_alto_alerta BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger para calcular finanzas
CREATE OR REPLACE FUNCTION calcular_finanzas()
RETURNS TRIGGER AS $$
BEGIN
    -- Costo variable total
    NEW.costo_variable_total = NEW.costo_materia_prima + NEW.costo_gas + NEW.costo_insumos;
    
    -- Margen bruto
    NEW.margen_bruto = NEW.ingresos_brutos - NEW.costo_variable_total - NEW.comision_rappi;
    NEW.margen_bruto_porcentaje = (NEW.margen_bruto / NEW.ingresos_brutos) * 100;
    
    -- Margen neto
    NEW.margen_neto = NEW.margen_bruto - NEW.costo_laboral - NEW.costos_fijos;
    NEW.margen_neto_porcentaje = (NEW.margen_neto / NEW.ingresos_brutos) * 100;
    
    -- Food cost
    NEW.food_cost_porcentaje = (NEW.costo_materia_prima / NEW.ingresos_brutos) * 100;
    
    -- Costo laboral
    NEW.costo_laboral_porcentaje = (NEW.costo_laboral / NEW.ingresos_brutos) * 100;
    
    -- Alertas
    NEW.margen_bajo_alerta = NEW.margen_neto_porcentaje < 18;
    NEW.food_cost_alto_alerta = NEW.food_cost_porcentaje > 40;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calcular_finanzas
    BEFORE INSERT OR UPDATE ON finanzas_diarias
    FOR EACH ROW EXECUTE FUNCTION calcular_finanzas();

-- ============================================
-- MÓDULO PERSONAS
-- ============================================

CREATE TABLE empleados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(200) NOT NULL,
    rol VARCHAR(100) NOT NULL, -- cocinero, ayudante, cajero
    telefono VARCHAR(50),
    email VARCHAR(200),
    fecha_ingreso DATE NOT NULL,
    costo_mensual DECIMAL(10,2),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE checklist_diario (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL,
    empleado_id UUID REFERENCES empleados(id),
    
    -- Checklist apertura
    llegada_puntual BOOLEAN DEFAULT FALSE,
    horno_listo BOOLEAN DEFAULT FALSE,
    pollos_temperatura BOOLEAN DEFAULT FALSE,
    guarniciones_listas BOOLEAN DEFAULT FALSE,
    banio_limpio BOOLEAN DEFAULT FALSE,
    caja_cambio BOOLEAN DEFAULT FALSE,
    
    -- Checklist cierre
    horno_apagado BOOLEAN DEFAULT FALSE,
    sobrantes_refrigerados BOOLEAN DEFAULT FALSE,
    caja_contada BOOLEAN DEFAULT FALSE,
    local_limpio BOOLEAN DEFAULT FALSE,
    puertas_cerradas BOOLEAN DEFAULT FALSE,
    
    -- Métricas
    errores_operativos INTEGER DEFAULT 0,
    feedback_negativo INTEGER DEFAULT 0,
    
    -- Puntaje (auto-calculado)
    checklist_apertura_pct DECIMAL(5,2),
    checklist_cierre_pct DECIMAL(5,2),
    puntaje_total INTEGER,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(fecha, empleado_id)
);

-- Trigger para calcular puntaje
CREATE OR REPLACE FUNCTION calcular_puntaje_checklist()
RETURNS TRIGGER AS $$
DECLARE
    apertura_total INTEGER := 6;
    cierre_total INTEGER := 5;
    apertura_completados INTEGER;
    cierre_completados INTEGER;
BEGIN
    -- Contar checks de apertura
    apertura_completados := (
        CASE WHEN NEW.llegada_puntual THEN 1 ELSE 0 END +
        CASE WHEN NEW.horno_listo THEN 1 ELSE 0 END +
        CASE WHEN NEW.pollos_temperatura THEN 1 ELSE 0 END +
        CASE WHEN NEW.guarniciones_listas THEN 1 ELSE 0 END +
        CASE WHEN NEW.banio_limpio THEN 1 ELSE 0 END +
        CASE WHEN NEW.caja_cambio THEN 1 ELSE 0 END
    );
    
    -- Contar checks de cierre
    cierre_completados := (
        CASE WHEN NEW.horno_apagado THEN 1 ELSE 0 END +
        CASE WHEN NEW.sobrantes_refrigerados THEN 1 ELSE 0 END +
        CASE WHEN NEW.caja_contada THEN 1 ELSE 0 END +
        CASE WHEN NEW.local_limpio THEN 1 ELSE 0 END +
        CASE WHEN NEW.puertas_cerradas THEN 1 ELSE 0 END
    );
    
    -- Calcular porcentajes
    NEW.checklist_apertura_pct = (apertura_completados::DECIMAL / apertura_total) * 100;
    NEW.checklist_cierre_pct = (cierre_completados::DECIMAL / cierre_total) * 100;
    
    -- Puntaje total (0-100)
    NEW.puntaje_total = ((apertura_completados + cierre_completados)::DECIMAL / 
                        (apertura_total + cierre_total)) * 100;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calcular_puntaje
    BEFORE INSERT OR UPDATE ON checklist_diario
    FOR EACH ROW EXECUTE FUNCTION calcular_puntaje_checklist();

-- ============================================
-- VISTAS PARA DASHBOARD
-- ============================================

-- Vista resumen diario
CREATE VIEW v_resumen_diario AS
SELECT 
    p.fecha,
    p.dia_semana,
    v.total_ventas,
    v.ticket_promedio,
    v.porcentaje_whatsapp,
    p.merma_porcentaje,
    p.merma_alerta,
    f.margen_neto_porcentaje,
    f.margen_bajo_alerta,
    f.food_cost_porcentaje,
    f.food_cost_alto_alerta
FROM produccion_diaria p
LEFT JOIN ventas_diarias v ON v.fecha = p.fecha
LEFT JOIN finanzas_diarias f ON f.fecha = p.fecha;

-- Vista comparativa semanal
CREATE VIEW v_comparativa_semanal AS
SELECT 
    DATE_TRUNC('week', fecha) as semana,
    COUNT(*) as dias_operativos,
    SUM(total_ventas) as ventas_totales,
    AVG(ticket_promedio) as ticket_promedio,
    AVG(merma_porcentaje) as merma_promedio,
    AVG(margen_neto_porcentaje) as margen_promedio
FROM v_resumen_diario
GROUP BY DATE_TRUNC('week', fecha)
ORDER BY semana DESC;

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

INSERT INTO empleados (nombre, rol, fecha_ingreso, costo_mensual) VALUES
    ('Juan Pérez', 'cocinero', '2024-01-15', 450000),
    ('María García', 'ayudante', '2024-02-01', 350000),
    ('Carlos López', 'cajero', '2024-01-20', 380000);

-- Insertar producción de ejemplo
INSERT INTO produccion_diaria (
    fecha, dia_semana, pollos_preparados, pollos_vendidos, 
    peso_crudo_total, peso_cocido_total, tiempo_horno_minutos
) VALUES
    ('2026-02-20', 'jueves', 50, 48, 75.5, 52.8, 180),
    ('2026-02-21', 'viernes', 60, 58, 90.2, 63.5, 195),
    ('2026-02-22', 'sábado', 70, 68, 105.0, 74.2, 210);

-- Insertar ventas de ejemplo
INSERT INTO ventas_diarias (
    fecha, total_ventas, total_pedidos, 
    ventas_rappi, ventas_whatsapp, ventas_local
) VALUES
    ('2026-02-20', 1450000, 52, 580000, 290000, 580000),
    ('2026-02-21', 1890000, 63, 756000, 567000, 567000),
    ('2026-02-22', 2200000, 71, 880000, 660000, 660000);

-- Insertar finanzas de ejemplo
INSERT INTO finanzas_diarias (
    fecha, ingresos_brutos, costo_materia_prima, costo_gas, costo_insumos,
    comision_rappi, costo_laboral, costos_fijos
) VALUES
    ('2026-02-20', 1450000, 380000, 25000, 45000, 162400, 150000, 50000),
    ('2026-02-21', 1890000, 456000, 30000, 55000, 211680, 150000, 50000),
    ('2026-02-22', 2200000, 532000, 35000, 65000, 246400, 150000, 50000);
