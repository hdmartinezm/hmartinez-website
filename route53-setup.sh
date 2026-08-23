#!/bin/bash

# Script para configurar Route53 para hmartinez.info
# Ejecutar después de tener CloudFront configurado

echo "🌐 Configurando DNS en Route53 para hmartinez.info..."

# 1. Detectar Hosted Zone ID
echo "🔍 Detectando Hosted Zone..."
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones \
  --query "HostedZones[?Name=='hmartinez.info.'].Id" \
  --output text | sed 's|/hostedzone/||')

if [ -z "$HOSTED_ZONE_ID" ]; then
    echo "❌ No se encontró la Hosted Zone para hmartinez.info"
    echo "💡 Crear Hosted Zone manualmente en Route53 primero"
    exit 1
fi

echo "✅ Hosted Zone encontrada: $HOSTED_ZONE_ID"

# 2. Detectar CloudFront Distribution
echo "🔍 Detectando distribución de CloudFront..."
DISTRIBUTION_DOMAIN=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Origins.Items[0].DomainName=='hmartinez.info.s3.amazonaws.com'].DomainName" \
  --output text)

if [ -z "$DISTRIBUTION_DOMAIN" ] || [ "$DISTRIBUTION_DOMAIN" == "None" ]; then
    echo "⚠️  No se detectó CloudFront. Configurando para S3 directo..."
    ENDPOINT_DOMAIN="hmartinez.info.s3-website-us-east-1.amazonaws.com"
    HOSTED_ZONE_ID_TARGET="Z3AQBSTGFYJSTF"  # S3 website us-east-1
else
    echo "✅ CloudFront detectado: $DISTRIBUTION_DOMAIN"
    ENDPOINT_DOMAIN=$DISTRIBUTION_DOMAIN
    HOSTED_ZONE_ID_TARGET="Z2FDTNDATAQYW2"  # CloudFront
fi

# 3. Crear/Actualizar registro A para dominio principal
echo "📝 Configurando registro A para hmartinez.info..."
aws route53 change-resource-record-sets \
  --hosted-zone-id $HOSTED_ZONE_ID \
  --change-batch "{
    \"Changes\": [{
      \"Action\": \"UPSERT\",
      \"ResourceRecordSet\": {
        \"Name\": \"hmartinez.info\",
        \"Type\": \"A\",
        \"AliasTarget\": {
          \"DNSName\": \"$ENDPOINT_DOMAIN\",
          \"EvaluateTargetHealth\": false,
          \"HostedZoneId\": \"$HOSTED_ZONE_ID_TARGET\"
        }
      }
    }]
  }"

# 4. Crear/Actualizar registro A para www
echo "📝 Configurando registro A para www.hmartinez.info..."
aws route53 change-resource-record-sets \
  --hosted-zone-id $HOSTED_ZONE_ID \
  --change-batch "{
    \"Changes\": [{
      \"Action\": \"UPSERT\",
      \"ResourceRecordSet\": {
        \"Name\": \"www.hmartinez.info\",
        \"Type\": \"A\",
        \"AliasTarget\": {
          \"DNSName\": \"$ENDPOINT_DOMAIN\",
          \"EvaluateTargetHealth\": false,
          \"HostedZoneId\": \"$HOSTED_ZONE_ID_TARGET\"
        }
      }
    }]
  }"

# 5. Verificar propagación DNS
echo "⏳ Esperando propagación DNS (esto puede tomar unos minutos)..."
sleep 30

echo "🔍 Verificando resolución DNS..."
dig +short hmartinez.info
dig +short www.hmartinez.info

echo "✅ Configuración de Route53 completada!"
echo ""
echo "🌐 URLs disponibles:"
echo "   • https://hmartinez.info"
echo "   • https://www.hmartinez.info"
echo ""
echo "⏰ La propagación DNS puede tomar hasta 48 horas en completarse globalmente."
echo "🔧 Verifica en: https://dnschecker.org/#A/hmartinez.info"

# 6. Comandos útiles para verificación
echo ""
echo "📊 Comandos útiles para verificación:"
echo "dig hmartinez.info"
echo "nslookup hmartinez.info"
echo "curl -I https://hmartinez.info"