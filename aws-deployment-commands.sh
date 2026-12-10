#!/bin/bash

# Script para actualizar S3 y Route53 para hmartinez.info
# Ejecutar desde la carpeta raíz del proyecto

# Configuración de AWS
export AWS_PROFILE=MasterClaude

# Variables configuradas para hmartinez.info
BUCKET_NAME="hmartinez.info"
DISTRIBUTION_ID=""  # Se detectará automáticamente o déjalo vacío si no tienes CloudFront

echo "🚀 Iniciando actualización de hmartinez.info..."

# 1. Sincronizar archivos con S3
echo "📁 Subiendo archivos a S3..."
aws s3 sync . s3://hmartinez.info \
  --exclude "*.sh" \
  --exclude "*.md" \
  --exclude "analytics-setup.html" \
  --exclude ".git/*" \
  --exclude "aws-deployment-commands.sh" \
  --exclude "cloudfront-setup.json" \
  --exclude "node_modules/*" \
  --exclude "api/*" \
  --exclude ".serverless/*" \
  --exclude "*.zip" \
  --exclude ".vscode/*" \
  --delete

# 2. Configurar headers para archivos específicos
echo "⚙️ Configurando headers de cache..."

# HTML files - cache corto para actualizaciones frecuentes
aws s3 cp index.html s3://hmartinez.info/index.html \
  --cache-control "max-age=300, must-revalidate" \
  --content-type "text/html; charset=utf-8"

aws s3 cp generic.html s3://hmartinez.info/generic.html \
  --cache-control "max-age=300, must-revalidate" \
  --content-type "text/html; charset=utf-8"

aws s3 cp elements.html s3://hmartinez.info/elements.html \
  --cache-control "max-age=300, must-revalidate" \
  --content-type "text/html; charset=utf-8"

# CSS files - cache largo con versionado
aws s3 sync assets/css/ s3://hmartinez.info/assets/css/ \
  --cache-control "max-age=31536000, immutable" \
  --content-type "text/css"

# JS files - cache largo con versionado
aws s3 sync assets/js/ s3://hmartinez.info/assets/js/ \
  --cache-control "max-age=31536000, immutable" \
  --content-type "application/javascript"

# Imágenes - cache muy largo
aws s3 sync images/ s3://hmartinez.info/images/ \
  --cache-control "max-age=31536000, immutable"

# Archivos SEO - cache medio
aws s3 cp robots.txt s3://hmartinez.info/robots.txt \
  --cache-control "max-age=86400" \
  --content-type "text/plain"

aws s3 cp sitemap.xml s3://hmartinez.info/sitemap.xml \
  --cache-control "max-age=86400" \
  --content-type "application/xml"

# 3. Detectar y configurar CloudFront automáticamente
echo "🔍 Detectando distribución de CloudFront..."
DISTRIBUTION_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Aliases.Items[0]=='hmartinez.info'].Id" \
  --output text)

if [ ! -z "$DISTRIBUTION_ID" ] && [ "$DISTRIBUTION_ID" != "None" ]; then
    echo "📡 CloudFront detectado: $DISTRIBUTION_ID"
    echo "🔄 Invalidando cache de CloudFront..."
    INVALIDATION_ID=$(aws cloudfront create-invalidation \
      --distribution-id $DISTRIBUTION_ID \
      --paths "/*" \
      --query 'Invalidation.Id' \
      --output text)

    echo "⏳ Esperando que la invalidación $INVALIDATION_ID se complete..."
    aws cloudfront wait invalidation-completed \
      --distribution-id $DISTRIBUTION_ID \
      --id $INVALIDATION_ID
else
    echo "⚠️  No se detectó CloudFront. El sitio funcionará directamente desde S3."
    echo "💡 Recomendación: Configurar CloudFront para mejor performance y HTTPS."
fi

# 4. Verificar y configurar bucket para hosting web
echo "🔍 Verificando configuración del bucket..."
aws s3api get-bucket-website --bucket hmartinez.info 2>/dev/null || {
    echo "⚙️ Configurando bucket para hosting web..."
    aws s3api put-bucket-website \
      --bucket hmartinez.info \
      --website-configuration '{
        "IndexDocument": {"Suffix": "index.html"},
        "ErrorDocument": {"Key": "index.html"}
      }'
}

# 5. Verificar política del bucket
echo "🔒 Verificando política de acceso público..."
aws s3api get-bucket-policy --bucket hmartinez.info 2>/dev/null || {
    echo "📝 Configurando política de acceso público..."
    aws s3api put-bucket-policy \
      --bucket hmartinez.info \
      --policy '{
        "Version": "2012-10-17",
        "Statement": [
          {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::hmartinez.info/*"
          }
        ]
      }'
}

echo "✅ Actualización completada!"
echo "🌐 Tu sitio está disponible en:"
echo "   📍 S3 Direct: http://hmartinez.info.s3-website-us-east-1.amazonaws.com"
if [ ! -z "$DISTRIBUTION_ID" ] && [ "$DISTRIBUTION_ID" != "None" ]; then
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.DomainName' --output text)
    echo "   🚀 CloudFront: https://$CLOUDFRONT_DOMAIN"
    echo "   🌍 Dominio: https://hmartinez.info"
fi

# Comandos adicionales útiles:
echo ""
echo "📊 Comandos útiles para monitoreo:"
echo "Ver logs de CloudFront: aws logs describe-log-groups --log-group-name-prefix '/aws/cloudfront'"
echo "Verificar SSL: aws acm list-certificates --region us-east-1"
echo "Estado del bucket: aws s3api head-bucket --bucket $BUCKET_NAME"