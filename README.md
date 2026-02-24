# RotoSmart - Sistema de Gestión para Rotiserías

Sistema integral para control de producción, ventas, inventario, finanzas y personal de rotiserías modernas.

## 🚀 Características

- **Producción**: Control de merma, tiempo de horno, eficiencia
- **Ventas**: Multi-canal (Rappi, WhatsApp, Local) con métricas en tiempo real
- **Finanzas**: Margen bruto/neto, food cost, punto de equilibrio
- **Inventario**: Control semanal con detección de diferencias
- **Personal**: Checklists de apertura/cierre, control de turnos

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 14 + Tailwind CSS + Recharts
- **Backend**: FastAPI + SQLAlchemy
- **Base de datos**: PostgreSQL 15
- **Deploy**: Docker Compose

## 📦 Instalación

### Requisitos
- Docker + Docker Compose
- Node.js 20+ (para desarrollo frontend)
- Python 3.11+ (para desarrollo backend)

### Iniciar con Docker

```bash
cd projects/rotisera
docker-compose up -d
```

Servicios disponibles:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- PostgreSQL: localhost:5432

### Desarrollo Local

**Backend:**
```bash
cd src/backend
poetry install
poetry run uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd src/frontend
npm install
npm run dev
```

## 📊 Dashboard

El dashboard principal muestra:
- Ventas del día y ticket promedio
- Margen bruto y % merma
- Producción (preparados vs vendidos)
- % Venta directa (sin intermediarios)
- Alertas automáticas (merma >32%, margen <18%)
- Gráficos de evolución semanal
- Distribución por canales

## 🗄️ Estructura de Base de Datos

### Tablas Principales
- `produccion_diaria` - Registro diario de producción
- `ventas_diarias` - Ventas por canal
- `finanzas_diarias` - Ingresos y costos
- `inventario_semanal` - Control de stock
- `empleados` + `checklists_diarios` - Gestión de personal

### Vistas
- `vista_diaria_consolidada` - Datos unificados del día
- `vista_semanal_resumen` - Métricas semanales

## 🧮 Fórmulas Clave

**Merma:**
```
% Merma = (Peso crudo - Peso cocido) / Peso crudo × 100
Meta: ≤30%
```

**Sugerencia Producción:**
```
Día N+1 = Promedio últimos 3 días iguales × 1.10
```

**Margen Neto:**
```
Margen Neto = (Ingresos - Costos totales) / Ingresos × 100
Meta: ≥18%
```

## 🔌 API Endpoints

### Dashboard
- `GET /api/dashboard/resumen-hoy` - Resumen del día
- `GET /api/dashboard/evolucion-semanal` - Datos para gráficos
- `GET /api/dashboard/comparativo-canales` - Ventas por canal

### Producción
- `GET /api/produccion/` - Listar registros
- `POST /api/produccion/` - Crear registro
- `GET /api/produccion/sugerencia/{fecha}` - Sugerencia de producción

### Ventas
- `GET /api/ventas/` - Listar ventas
- `POST /api/ventas/` - Registrar ventas
- `GET /api/ventas/stats/resumen` - Estadísticas

### Finanzas
- `GET /api/finanzas/` - Datos financieros
- `GET /api/finanzas/stats/margenes` - Márgenes calculados

## 🎯 Principios del Negocio

1. **No agregar productos hasta**:
   - 3 meses con margen estable
   - 80% de producción vendida
   - Sistema funcionando sin intervención 2 semanas

2. **Siempre usar datos**, nunca intuición

3. **Merma > 32% = parar y revisar**

4. **Ticket promedio < $25k = revisar oferta**

## 📄 Licencia

MIT - Libre para usar y modificar.

---

**RotoSmart** - Hecho con ❤️ para rotiserías modernas.
