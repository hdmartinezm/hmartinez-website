#!/bin/bash

# Script de verificación post-despliegue para hmartinez.info

echo "🔍 Verificando despliegue de hmartinez.info..."
echo "=============================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para verificar URL
check_url() {
    local url=$1
    local expected_code=${2:-200}
    
    echo -n "Verificando $url... "
    
    local response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
    
    if [ "$response" = "$expected_code" ]; then
        echo -e "${GREEN}✅ OK ($response)${NC}"
        return 0
    else
        echo -e "${RED}❌ Error ($response)${NC}"
        return 1
    fi
}

# Función para verificar DNS
check_dns() {
    local domain=$1
    echo -n "Verificando DNS para $domain... "
    
    if dig +short "$domain" | grep -q .; then
        echo -e "${GREEN}✅ Resuelve${NC}"
        return 0
    else
        echo -e "${RED}❌ No resuelve${NC}"
        return 1
    fi
}

# Función para verificar SSL
check_ssl() {
    local domain=$1
    echo -n "Verificando SSL para $domain... "
    
    if echo | openssl s_client -connect "$domain:443" -servername "$domain" 2>/dev/null | grep -q "Verify return code: 0"; then
        echo -e "${GREEN}✅ Válido${NC}"
        return 0
    else
        echo -e "${RED}❌ Inválido${NC}"
        return 1
    fi
}

echo ""
echo "🌐 Verificando DNS..."
echo "===================="
check_dns "hmartinez.info"
check_dns "www.hmartinez.info"

echo ""
echo "🔒 Verificando SSL..."
echo "===================="
check_ssl "hmartinez.info"
check_ssl "www.hmartinez.info"

echo ""
echo "📡 Verificando URLs..."
echo "====================="
check_url "https://hmartinez.info"
check_url "https://www.hmartinez.info"
check_url "https://hmartinez.info/robots.txt"
check_url "https://hmartinez.info/sitemap.xml"

echo ""
echo "⚡ Verificando Performance..."
echo "============================"

# Verificar tiempo de respuesta
echo -n "Tiempo de respuesta... "
response_time=$(curl -o /dev/null -s -w "%{time_total}" https://hmartinez.info)
if (( $(echo "$response_time < 2.0" | bc -l) )); then
    echo -e "${GREEN}✅ Rápido (${response_time}s)${NC}"
else
    echo -e "${YELLOW}⚠️  Lento (${response_time}s)${NC}"
fi

# Verificar compresión
echo -n "Compresión GZIP... "
if curl -s -H "Accept-Encoding: gzip" -I https://hmartinez.info | grep -q "Content-Encoding: gzip"; then
    echo -e "${GREEN}✅ Habilitada${NC}"
else
    echo -e "${YELLOW}⚠️  No detectada${NC}"
fi

echo ""
echo "🔍 Verificando SEO..."
echo "===================="

# Verificar meta tags
echo -n "Meta description... "
if curl -s https://hmartinez.info | grep -q '<meta name="description"'; then
    echo -e "${GREEN}✅ Presente${NC}"
else
    echo -e "${RED}❌ Faltante${NC}"
fi

echo -n "Open Graph... "
if curl -s https://hmartinez.info | grep -q 'property="og:'; then
    echo -e "${GREEN}✅ Presente${NC}"
else
    echo -e "${RED}❌ Faltante${NC}"
fi

echo -n "Schema.org... "
if curl -s https://hmartinez.info | grep -q 'application/ld+json'; then
    echo -e "${GREEN}✅ Presente${NC}"
else
    echo -e "${RED}❌ Faltante${NC}"
fi

echo ""
echo "🛡️ Verificando Seguridad..."
echo "==========================="

# Verificar headers de seguridad
headers=$(curl -s -I https://hmartinez.info)

echo -n "HTTPS redirect... "
if curl -s -I http://hmartinez.info | grep -q "301\|302"; then
    echo -e "${GREEN}✅ Configurado${NC}"
else
    echo -e "${YELLOW}⚠️  No detectado${NC}"
fi

echo -n "Security headers... "
security_count=0
if echo "$headers" | grep -qi "strict-transport-security"; then ((security_count++)); fi
if echo "$headers" | grep -qi "x-content-type-options"; then ((security_count++)); fi
if echo "$headers" | grep -qi "x-frame-options"; then ((security_count++)); fi

if [ $security_count -ge 2 ]; then
    echo -e "${GREEN}✅ Configurados ($security_count/3)${NC}"
else
    echo -e "${YELLOW}⚠️  Parciales ($security_count/3)${NC}"
fi

echo ""
echo "📊 Verificando AWS Resources..."
echo "==============================="

# Verificar S3
echo -n "Bucket S3... "
if aws s3api head-bucket --bucket hmartinez.info 2>/dev/null; then
    echo -e "${GREEN}✅ Accesible${NC}"
else
    echo -e "${RED}❌ Error${NC}"
fi

# Verificar CloudFront
echo -n "CloudFront... "
DISTRIBUTION_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Origins.Items[0].DomainName=='hmartinez.info.s3.amazonaws.com'].Id" \
  --output text 2>/dev/null)

if [ ! -z "$DISTRIBUTION_ID" ] && [ "$DISTRIBUTION_ID" != "None" ]; then
    echo -e "${GREEN}✅ Configurado ($DISTRIBUTION_ID)${NC}"
else
    echo -e "${YELLOW}⚠️  No configurado${NC}"
fi

# Verificar Route53
echo -n "Route53... "
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones \
  --query "HostedZones[?Name=='hmartinez.info.'].Id" \
  --output text 2>/dev/null | sed 's|/hostedzone/||')

if [ ! -z "$HOSTED_ZONE_ID" ]; then
    echo -e "${GREEN}✅ Configurado ($HOSTED_ZONE_ID)${NC}"
else
    echo -e "${YELLOW}⚠️  No configurado${NC}"
fi

echo ""
echo "📈 Recomendaciones..."
echo "===================="

# Generar recomendaciones basadas en los resultados
echo "🔧 Próximos pasos sugeridos:"

if ! curl -s https://hmartinez.info | grep -q 'gtag\|analytics'; then
    echo "   • Configurar Google Analytics"
fi

if [ -z "$DISTRIBUTION_ID" ] || [ "$DISTRIBUTION_ID" == "None" ]; then
    echo "   • Configurar CloudFront para mejor performance"
fi

if ! echo "$headers" | grep -qi "strict-transport-security"; then
    echo "   • Agregar headers de seguridad"
fi

echo "   • Registrar en Google Search Console"
echo "   • Configurar monitoreo con CloudWatch"
echo "   • Optimizar imágenes (WebP, compresión)"

echo ""
echo "🎯 Herramientas de testing recomendadas:"
echo "   • Google PageSpeed Insights: https://pagespeed.web.dev/"
echo "   • GTmetrix: https://gtmetrix.com/"
echo "   • SSL Labs: https://www.ssllabs.com/ssltest/"
echo "   • DNS Checker: https://dnschecker.org/"

echo ""
echo "✅ Verificación completada!"