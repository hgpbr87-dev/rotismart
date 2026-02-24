# Configuración de Deploy Coolify

## Variables de Entorno para Producción

```bash
# Database
POSTGRES_USER=rotismart_prod
POSTGRES_PASSWORD=CHANGE_THIS_PASSWORD
POSTGRES_DB=rotismart_prod

# Backend
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
DEBUG=false
SECRET_KEY=CHANGE_THIS_SECRET_KEY_MIN_32_CHARS
CORS_ORIGINS=["https://rotismart.javalixo.ddns.net"]

# Frontend
NEXT_PUBLIC_API_URL=https://api.rotismart.javalixo.ddns.net
```

## URLs Propuestas

- **Frontend**: https://rotismart.javalixo.ddns.net
- **Backend API**: https://api.rotismart.javalixo.ddns.net
- **API Docs**: https://api.rotismart.javalixo.ddns.net/docs

## Instrucciones Manuales (si la API falla)

1. Abrir Coolify UI: http://localhost:8001
2. Crear nuevo proyecto "RotoSmart"
3. Agregar servicio PostgreSQL
4. Agregar servicio desde GitHub: https://github.com/hgpbr87-dev/rotismart
5. Seleccionar Dockerfile del backend
6. Configurar variables de entorno
7. Deploy

## Estado

- [ ] Proyecto creado en Coolify
- [ ] Base de datos PostgreSQL configurada
- [ ] Backend deployado
- [ ] Frontend deployado
- [ ] Dominio configurado
- [ ] SSL activo
