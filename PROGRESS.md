# RotoSmart - Progreso del Proyecto

**Fecha última actualización**: 2026-02-24  
**Versión actual**: 1.1.0  
**Estado**: MVP Completo - Todos los módulos funcionales

---

## 🎯 Visión del Proyecto

RotoSmart es un sistema integral de gestión para rotiserías modernas que permite controlar:
- Producción diaria y merma
- Ventas multi-canal (Rappi, WhatsApp, Local)
- Finanzas y márgenes
- Inventario de materias primas
- Personal y checklists operativos

**Meta de negocio**: Ayudar a rotiserías a mantener merma ≤30%, margen neto ≥18%, y ticket promedio ≥$30.000 ARS.

---

## 📁 Estructura del Proyecto

```
projects/rotisera/
├── MVP.md                    # Documentación completa del MVP
├── README.md                 # Guía de uso y setup
├── PROGRESS.md               # Este archivo - Estado del proyecto
├── coolify.yml              # Configuración de deploy
├── docker-compose.yml       # Desarrollo local
├── .env.example             # Variables de entorno
├── database/
│   └── schema.sql           # Esquema PostgreSQL completo
├── src/
│   ├── backend/             # FastAPI + SQLAlchemy
│   │   ├── app/
│   │   │   ├── main.py      # Entry point
│   │   │   ├── config.py    # Configuración
│   │   │   ├── database.py  # Conexión DB
│   │   │   ├── models.py    # Modelos SQLAlchemy (8 tablas)
│   │   │   ├── schemas.py   # Pydantic schemas
│   │   │   └── routes/      # 6 routers API
│   │   │       ├── produccion.py
│   │   │       ├── ventas.py
│   │   │       ├── finanzas.py
│   │   │       ├── inventario.py
│   │   │       ├── personal.py
│   │   │       └── dashboard.py
│   │   ├── Dockerfile
│   │   └── pyproject.toml
│   └── frontend/            # Next.js 14 + Tailwind
│       ├── app/
│       │   ├── page.tsx           # Dashboard principal
│       │   ├── layout.tsx
│       │   ├── registro/
│       │   │   ├── page.tsx       # Formularios de entrada
│       │   │   └── layout.tsx
│       │   ├── reportes/
│       │   │   └── page.tsx       # Exportación de datos
│       │   └── components/
│       │       ├── ProduccionForm.tsx
│       │       ├── VentasForm.tsx
│       │       ├── FinanzasForm.tsx
│       │       ├── InventarioForm.tsx    ← NUEVO
│       │       └── PersonalForm.tsx      ← NUEVO
│       ├── Dockerfile
│       └── package.json
```

---

## ✅ Features Implementadas

### Backend (FastAPI)

| Módulo | Endpoints | Estado |
|--------|-----------|--------|
| **Producción** | GET /, POST /, PUT /{id}, /stats/merma, /sugerencia/{fecha} | ✅ Completo |
| **Ventas** | GET /, POST /, PUT /{id}, /stats/resumen | ✅ Completo |
| **Finanzas** | GET /, POST /, /stats/margenes | ✅ Completo |
| **Inventario** | GET /, POST /, /alertas, /proveedores, /ordenes | ✅ Completo |
| **Personal** | GET /empleados, POST /, PUT /, DELETE /, /checklists, /turnos | ✅ Completo |
| **Dashboard** | /resumen-hoy, /evolucion-semanal, /comparativo-canales | ✅ Completo |

### Frontend (Next.js)

| Página | Features | Estado |
|--------|----------|--------|
| **Dashboard /** | KPIs en tiempo real, gráficos, alertas, navegación | ✅ Completo |
| **Registro /registro** | 5 formularios: Producción, Ventas, Finanzas, Inventario, Personal | ✅ Completo |
| **Reportes /reportes** | Exportación CSV por rango de fechas | ✅ Completo |

**Componentes creados**:
- ✅ ProduccionForm - Control de merma y producción
- ✅ VentasForm - Multi-canal con cálculo de ticket
- ✅ FinanzasForm - Métricas financieras en tiempo real
- ✅ InventarioForm - Control semanal con alertas de diferencia
- ✅ PersonalForm - Empleados y checklists diarios

### Base de Datos (PostgreSQL)

| Tabla | Columnas calculadas | Triggers | Estado |
|-------|---------------------|----------|--------|
| produccion_diaria | merma_porcentaje, alerta_merma | ✅ updated_at | ✅ |
| ventas_diarias | ticket_promedio, % canales, alertas | ✅ updated_at | ✅ |
| finanzas_diarias | márgenes, food_cost, alertas | ✅ updated_at | ✅ |
| inventario_semanal | diferencias, alertas | ✅ updated_at | ✅ |
| empleados | - | - | ✅ |
| checklists_diarios | apertura_completo, cierre_completo | ✅ updated_at | ✅ |
| sucursales | - | - | ✅ |
| productos | - | - | ✅ |

**Vistas creadas**:
- `vista_diaria_consolidada` - Datos unificados del día
- `vista_semanal_resumen` - Métricas semanales

**Funciones PostgreSQL**:
- `calcular_sugerencia_produccion(sucursal_id, fecha)` - Sugiere cantidad basada en promedio
- `obtener_alertas_dia(sucursal_id, fecha)` - Retorna alertas activas

---

## 🔧 Configuración Técnica

### Variables de Entorno (.env)

```bash
# Backend
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rotismart
DEBUG=true                    # false en producción
SECRET_KEY=your-secret-key    # Cambiar en producción

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000  # URL del backend
```

### Stack Tecnológico

| Capa | Tecnología | Versión |
|------|------------|---------|
| Frontend | Next.js | 14.x |
| Frontend | React | 18.x |
| Frontend | Tailwind CSS | 3.x |
| Frontend | Recharts | 2.x |
| Backend | FastAPI | 0.109+ |
| Backend | SQLAlchemy | 2.0+ |
| Backend | Pydantic | 2.x |
| Database | PostgreSQL | 15 |
| Deploy | Docker Compose | - |
| Deploy | Coolify | (configurado) |

---

## 🚀 Cómo Ejecutar

### Desarrollo Local

```bash
cd projects/rotisera

# Opción 1: Docker Compose (recomendado)
docker-compose up -d

# URLs:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/docs
# - PostgreSQL: localhost:5432

# Opción 2: Manual
# Terminal 1 - DB
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:15

# Terminal 2 - Backend
cd src/backend
poetry install
poetry run uvicorn app.main:app --reload

# Terminal 3 - Frontend
cd src/frontend
npm install
npm run dev
```

### Deploy en Coolify

1. Conectar repositorio GitHub: `https://github.com/hgpbr87-dev/rotismart`
2. Coolify detectará automáticamente `coolify.yml`
3. Configurar variables de entorno en Coolify UI
4. Deploy automático en push a master

---

## 📊 Métricas y Alertas

### Métricas Clave

| Métrica | Fórmula | Meta | Alerta |
|---------|---------|------|--------|
| % Merma | (Crudo - Cocido) / Crudo × 100 | ≤30% | >32% |
| Ticket Promedio | Ventas / Pedidos | $30.000 | <$25.000 |
| Margen Neto | (Ingresos - Costos) / Ingresos × 100 | ≥18% | <18% |
| % Venta Directa | WhatsApp / Total × 100 | 60% mes 6 | - |
| % Dependencia Rappi | Rappi / Total × 100 | <50% | >50% |
| Food Cost | Costo Pollo / Ventas × 100 | ≤40% | >45% |

### Sugerencia de Producción

```python
# Algoritmo implementado
Día N+1 = Promedio(últimos 3 días iguales) × 1.10
```

Ejemplo: Si los últimos 3 viernes se vendieron 30, 32, 35 pollos:
- Promedio = (30 + 32 + 35) / 3 = 32.33
- Sugerencia = 32.33 × 1.10 = 36 pollos

---

## 🔄 Flujo de Trabajo

### Diario (Usuario)
1. Abrir Dashboard → Ver alertas y métricas del día anterior
2. Ir a /registro → Ingresar Producción del día
3. Ir a /registro → Ingresar Ventas del día
4. Ir a /registro → Ingresar datos Financieros
5. Revisar Dashboard → Verificar métricas calculadas

### Semanal (Usuario)
1. Ir a /reportes → Exportar CSV de Producción
2. Ir a /reportes → Exportar CSV de Ventas
3. Ir a /reportes → Exportar CSV de Finanzas
4. Analizar tendencias y ajustar operación

### Para Desarrolladores

```bash
# Estructura de commits
git add -A
git commit -m "Tipo: Descripción breve

- Cambio 1
- Cambio 2
- Cambio 3"
git push origin master
```

---

## 🚧 Pendientes / Roadmap

### Próximas Features (Prioridad Alta)

1. **Autenticación y Usuarios**
   - [ ] Login con JWT
   - [ ] Roles (admin, encargado, cajero)
   - [ ] Protección de rutas API

2. **Módulo de Inventario Completo**
   - [ ] UI para gestión de proveedores
   - [ ] UI para órdenes de compra
   - [ ] Alertas de stock bajo

3. **Módulo de Personal Completo**
   - [ ] UI para empleados
   - [ ] UI para turnos semanales
   - [ ] UI para checklists

4. **Predicción con IA**
   - [ ] Endpoint ML para predicción de demanda
   - [ ] Integración con scikit-learn
   - [ ] Modelo de regresión con estacionalidad

5. **Notificaciones**
   - [ ] Alertas por email
   - [ ] Alertas por WhatsApp
   - [ ] WebSockets para tiempo real

### Mejoras Futuras (Prioridad Media)

- [ ] App móvil (PWA)
- [ ] Integración con API de Rappi
- [ ] Facturación electrónica
- [ ] Múltiples sucursales
- [ ] API pública para integraciones

---

## 🐛 Known Issues

| Issue | Severidad | Workaround | Fix Plan |
|-------|-----------|------------|----------|
| Ninguno crítico identificado | - | - | - |

---

## 📚 Documentación Adicional

- `MVP.md` - Documentación completa del MVP con fórmulas de negocio
- `README.md` - Guía rápida de instalación
- API Docs - Disponible en `/docs` cuando el backend corre

---

## 🔗 Repositorios y Deploys

- **GitHub**: https://github.com/hgpbr87-dev/rotismart
- **Coolify**: Configurado para deploy automático
- **Estado Deploy**: Pendiente configuración final en Coolify UI

---

## 💡 Notas para Continuación

### Si vas a agregar una nueva tabla:

1. Crear modelo en `src/backend/app/models.py`
2. Crear schema en `src/backend/app/schemas.py`
3. Crear router en `src/backend/app/routes/`
4. Agregar router en `src/backend/app/main.py`
5. Crear migración SQL en `database/schema.sql`
6. Crear componente UI en `src/frontend/app/components/`
7. Actualizar este PROGRESS.md

### Convenciones de Código

- **Backend**: PEP 8, type hints obligatorios
- **Frontend**: ESLint + Prettier, componentes funcionales
- **Commits**: Conventional commits (feat:, fix:, docs:, etc.)
- **Branches**: `master` para producción, `develop` para desarrollo

### Testing (Pendiente)

```bash
# Backend
cd src/backend
poetry run pytest

# Frontend
cd src/frontend
npm test
```

---

## 📞 Contacto y Soporte

Para dudas técnicas o de negocio, revisar:
1. Este archivo PROGRESS.md
2. MVP.md para reglas de negocio
3. API Docs en `/docs` del backend

---

**Último commit**: `292f5a7` - Add: Formularios, Reportes y APIs completas  
**Commits totales**: 3  
**Líneas de código**: ~4,000 (estimado)

---

*Documento mantenido por OpenClaw - Actualizado automáticamente con cada cambio significativo*
