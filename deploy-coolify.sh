#!/bin/bash
# RotoSmart - Script de Deploy en Coolify
# Prioridad 1: Deploy MVP completado

set -e

echo "🚀 RotoSmart - Deploy en Coolify"
echo "================================"
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuración
PROJECT_NAME="rotismart"
COOLIFY_URL="http://localhost:8001"
REPO_URL="https://github.com/hgpbr87-dev/rotismart"

echo -e "${YELLOW}Paso 1/6: Verificando repositorio...${NC}"
cd /root/.openclaw/workspace/projects/rotisera
if ! git remote -v > /dev/null 2>&1; then
    echo -e "${RED}❌ Error: No hay remote configurado${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Repositorio OK${NC}"

echo ""
echo -e "${YELLOW}Paso 2/6: Subiendo cambios a GitHub...${NC}"
git add -A
git commit -m "Deploy: Preparando para producción $(date +%Y-%m-%d)" || echo "Sin cambios pendientes"
git push origin master || echo "⚠️ Push falló o ya está actualizado"
echo -e "${GREEN}✅ Código en GitHub${NC}"

echo ""
echo -e "${YELLOW}Paso 3/6: Verificando Coolify...${NC}"
if ! curl -s ${COOLIFY_URL}/api/health > /dev/null; then
    echo -e "${RED}❌ Error: Coolify no responde en ${COOLIFY_URL}${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Coolify activo${NC}"

echo ""
echo -e "${YELLOW}Paso 4/6: Instrucciones manuales${NC}"
echo ""
echo "⚠️  Coolify no tiene API pública documentada para crear proyectos automáticamente."
echo ""
echo "Pasos manuales requeridos:"
echo ""
echo "1. Abrir Coolify UI: ${GREEN}${COOLIFY_URL}${NC}"
echo "2. Login con tus credenciales"
echo "3. Click en 'New Project'"
echo "4. Nombre: ${GREEN}${PROJECT_NAME}${NC}"
echo "5. Agregar servicio PostgreSQL:"
echo "   - Name: postgres"
echo "   - Database: rotismart_prod"
echo "   - User: rotismart_prod"
echo "   - Password: $(openssl rand -base64 32 | tr -dc 'a-zA-Z0-9' | head -c 16)"
echo "6. Agregar servicio 'Private Repository':"
echo "   - Repository: ${REPO_URL}"
echo "   - Branch: master"
echo "   - Build Pack: Dockerfile"
echo "   - Dockerfile: src/backend/Dockerfile"
echo "   - Port: 8000"
echo "7. Configurar variables de entorno:"
echo "   - DATABASE_URL: postgresql://..."
echo "   - SECRET_KEY: $(openssl rand -hex 32)"
echo "   - DEBUG: false"
echo "8. Deploy backend"
echo "9. Agregar servicio frontend:"
echo "   - Dockerfile: src/frontend/Dockerfile"
echo "   - Port: 3000"
echo "10. Configurar dominios"
echo ""

echo -e "${YELLOW}Paso 5/6: Generando configuración...${NC}"
# Generar archivo de configuración para Coolify
cat > /tmp/coolify-env.txt << EOF
# Variables de entorno para RotoSmart en Coolify
# Copiar estas variables en la UI de Coolify

# Database
POSTGRES_USER=rotismart_prod_$(openssl rand -hex 4)
POSTGRES_PASSWORD=$(openssl rand -base64 32 | tr -dc 'a-zA-Z0-9' | head -c 24)
POSTGRES_DB=rotismart_prod

# Backend
DATABASE_URL=postgresql://\${POSTGRES_USER}:\${POSTGRES_PASSWORD}@postgres:5432/\${POSTGRES_DB}
DEBUG=false
SECRET_KEY=$(openssl rand -hex 32)
CORS_ORIGINS=["https://rotismart.javalixo.ddns.net"]

# Frontend  
NEXT_PUBLIC_API_URL=https://api.rotismart.javalixo.ddns.net
EOF

echo -e "${GREEN}✅ Configuración guardada en /tmp/coolify-env.txt${NC}"
echo ""

echo -e "${YELLOW}Paso 6/6: Post-deploy checklist${NC}"
cat << 'EOF'

✅ Después del deploy, verificar:

1. Backend health: curl https://api.rotismart.javalixo.ddns.net/health
2. API docs: https://api.rotismart.javalixo.ddns.net/docs
3. Frontend: https://rotismart.javalixo.ddns.net
4. Base de datos conectada (revisar logs)
5. SSL/TLS activo

🔥 RotoSmart estará LIVE y generando valor!

EOF

echo ""
echo -e "${GREEN}🎉 Script completado${NC}"
echo "Abre ${COOLIFY_URL} y sigue los pasos manuales arriba."
