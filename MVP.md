# MVP: RotiSmart - Sistema de Gestión para Rotisería

## 🎯 Visión
Sistema integral de gestión para rotisería moderna con control de producción, ventas, inventario, finanzas y personal. Dashboard central con automatizaciones IA.

---

## 🧱 ARQUITECTURA GENERAL

### 5 Módulos Principales:
1. **Producción** - Control de merma y eficiencia térmica
2. **Ventas** - Multi-canal (Rappi, WhatsApp, Local)
3. **Inventario** - Control semanal y detección de pérdidas
4. **Finanzas** - Margen bruto, food cost, punto de equilibrio
5. **Personas** - Checklists y control operativo

### Stack Tecnológico:
- **Frontend**: Next.js + Tailwind + Recharts
- **Backend**: FastAPI + PostgreSQL
- **Dashboard**: React con gráficos en tiempo real
- **IA**: Predicción de demanda y anomalías
- **Deploy**: Vercel (frontend) + Railway (backend)

---

## 🔥 MÓDULO 1 — PRODUCCIÓN

### Variables Diarias Obrigatorias:
```
- Fecha
- Día de semana
- Pollos preparados (cantidad)
- Peso promedio en crudo (kg)
- Peso promedio post cocción (kg)
- Pollos vendidos (cantidad)
- Pollos sobrantes (cantidad)
- % merma real
- Tiempo total de horno (minutos)
- Gas consumido estimado ($)
```

### Fórmulas Clave:
```
% Merma = (Peso crudo total − Peso cocido total) / Peso crudo total

Objetivo: Merma ≤ 30%
Alerta: Si > 32% → notificación inmediata
```

### Regla de Producción Dinámica:
```
Producción Día N+1 = Promedio últimos 3 días iguales × 1.10 (buffer 10%)

Ejemplo: Hoy es viernes
= (Pollos vendidos viernes pasado + viernes anterior + viernes antepasado) / 3 × 1.10

Nunca producir +20% sin datos históricos.
```

### Automatización IA:
- Predicción de demanda por día de semana
- Sugerencia automática de producción
- Alerta de merma excesiva
- Optimización de tiempo de horno

---

## 📦 MÓDULO 2 — VENTAS

### Variables por Día:
```
- Total ventas ($)
- Ventas Rappi ($)
- Ventas WhatsApp ($)
- Ventas Local ($)
- Ticket promedio ($)
- Combos vendidos (cantidad)
- Pollos sueltos vendidos (cantidad)
- Guarniciones vendidas (cantidad)
- Bebidas vendidas (cantidad)
- Total pedidos (cantidad)
```

### Métricas Clave:
```
Ticket promedio = Ventas totales / Total pedidos
Objetivo: $30.000 ARS

% Venta Directa = Ventas WhatsApp / Ventas totales
Meta:
- Mes 1: 20%
- Mes 3: 40%
- Mes 6: 60%
```

### Alertas Automáticas:
- Ticket promedio < $25.000 → revisar combos
- Ventas bajan 20% vs semana anterior → alerta marketing
- % Rappi > 50% → alerta dependencia de plataforma

---

## 📦 MÓDULO 3 — INVENTARIO

### Control Semanal:
```
- Stock inicial pollo (kg)
- Compras semana (kg)
- Consumo real (kg)
- Stock final (kg)
- Diferencia teórica vs real (kg)
```

### Control Robo/Pérdida:
```
Consumo teórico = Pollos vendidos × Peso promedio crudo

Diferencia = Consumo real − Consumo teórico

Si diferencia > 5% → investigar inmediatamente
```

### Stock de Seguridad:
```
Stock mínimo = Producción máxima día × 2

Alerta de compra cuando stock < mínimo
```

---

## 💰 MÓDULO 4 — FINANZAS

### Estructura Diaria Automática:
```
Ingresos brutos
− Comisión Rappi (aprox 25-30%)
− Costo variable estimado (pollo, gas, insumos)
= Margen bruto estimado
```

### KPIs Críticos:

**Food Cost**:
```
Food Cost = Costo materia prima / Ventas totales
Meta: ≤ 40%
```

**Costo Laboral**:
```
Costo Laboral = Costo empleados / Ventas totales
Meta: ≤ 30%
```

**Margen Neto**:
```
Margen Neto = (Ingresos − Costos totales) / Ingresos
Objetivo: ≥ 18%
```

### Punto de Equilibrio:
```
Punto equilibrio = Costos fijos mensuales / Margen neto promedio

Ejemplo:
- Costos fijos: $500.000
- Margen neto: 20%
- Punto equilibrio: $2.500.000 mensuales
```

---

## 👥 MÓDULO 5 — PERSONAS

### Checklist Simple:
```
- Llegada puntual (sí/no)
- Checklist apertura completo (sí/no)
- Checklist cierre completo (sí/no)
- Errores operativos detectados (cantidad)
- Feedback cliente negativo (cantidad)
```

### Checklist Apertura:
- [ ] Horno limpio y funcionando
- [ ] Pollos en temperatura ambiente
- [ ] Guarniciones preparadas
- [ ] Baño limpio
- [ ] Cajón con cambio

### Checklist Cierre:
- [ ] Horno apagado y limpio
- [ ] Sobrantes refrigerados
- [ ] Caja contada
- [ ] Local limpio
- [ ] Puertas cerradas

---

## 📊 DASHBOARD CENTRAL

### Vista Diaria:
```
┌─────────────────────────────────────────┐
│  VENTAS HOY        MARGEN HOY          │
│  $XXX.XXX          XX%                 │
├─────────────────────────────────────────┤
│  % MERMA    TICKET PROM    % DIRECTO   │
│  XX%        $XX.XXX        XX%         │
├─────────────────────────────────────────┤
│  PRODUCCIÓN SUGERIDA MAÑANA            │
│  XX pollos                             │
└─────────────────────────────────────────┘
```

### Vista Semanal:
- Evolución de ventas (gráfico de líneas)
- Evolución ticket promedio
- Evolución margen
- Tendencia por día de semana

### Vista Mensual:
- Resultado neto
- Punto de equilibrio alcanzado
- ROI acumulado
- Comparación mes anterior

---

## 🤖 AUTOMATIZACIONES CON IA

### 1. Predicción de Demanda:
```
Input: Histórico últimos 30 días
Output: Pollos a preparar mañana
Modelo: Regresión con estacionalidad
```

### 2. Detección de Anomalías:
```
- Merma > 32% → alerta
- Ventas bajan 20% vs promedio → alerta
- Diferencia inventario > 5% → alerta
```

### 3. Proyección de Caja:
```
Proyección 30 días basada en tendencia
Alerta si se proyecta pérdida
```

### 4. Sugerencias de Mejora:
```
Si margen bajo → sugerir combos más rentables
Si ticket bajo → sugerir upsells
Si merma alta → sugerir ajuste de horno
```

---

## 🚀 ESTRUCTURA DE BASE DE DATOS

### Tablas Principales:

**produccion_diaria**
- fecha, dia_semana, pollos_preparados, peso_crudo, peso_cocido, merma_pct

**ventas_diarias**
- fecha, total_ventas, ventas_rappi, ventas_whatsapp, ventas_local, ticket_promedio

**inventario_semanal**
- semana, stock_inicial, compras, consumo_real, stock_final, diferencia_pct

**finanzas_diarias**
- fecha, ingresos, costos, margen_bruto, margen_neto, food_cost_pct

**personal_checklist**
- fecha, empleado, llegada_puntual, checklist_apertura, checklist_cierre, errores

---

## 📅 ROADMAP MVP

### Semana 1: Setup
- [ ] Setup proyecto Next.js + FastAPI
- [ ] Base de datos PostgreSQL
- [ ] Estructura de tablas

### Semana 2: Core
- [ ] Formulario de producción diaria
- [ ] Formulario de ventas diarias
- [ ] Cálculo automático de merma

### Semana 3: Dashboard
- [ ] Vista diaria con métricas
- [ ] Gráficos de evolución
- [ ] Alertas automáticas

### Semana 4: IA
- [ ] Predicción de demanda
- [ ] Detección de anomalías
- [ ] Sugerencias automáticas

---

## 🎯 PRINCIPIOS FUNDAMENTALES

1. **No agregar productos hasta**:
   - 3 meses margen estable
   - 80% producción vendida
   - Sistema funcionando sin vos 2 semanas

2. **Nunca decidir por intuición**. Siempre usar datos.

3. **Merma > 32% = parar y revisar**

4. **Ticket promedio < $25k = revisar oferta**

---

## 📁 Archivos del Proyecto

```
projects/rotisera/
├── MVP.md              # Este documento
├── database/
│   └── schema.sql      # Esquema PostgreSQL
├── src/
│   ├── backend/        # FastAPI
│   └── frontend/       # Next.js
├── dashboard/          # Componentes dashboard
└── docs/               # Documentación
```

---

## 🎫 Tickets Relacionados

- TK-0025: Setup proyecto RotiSmart
- TK-0026: Diseñar base de datos
- TK-0027: Implementar módulo producción
- TK-0028: Implementar módulo ventas
- TK-0029: Implementar dashboard
- TK-0030: Agregar predicciones IA

---

**Prioridad**: HIGH  
**Stack**: Next.js + FastAPI + PostgreSQL  
**Deploy**: Vercel + Railway  
**ETA**: 4 semanas
