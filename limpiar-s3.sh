#!/bin/bash

# Script para limpiar S3 y dejar solo archivos funcionales del diseño minimalista
# hmartinez.info

BUCKET_NAME="hmartinez.info"

echo "🧹 Iniciando limpieza de S3 bucket: $BUCKET_NAME"
echo "⚠️  Se eliminarán archivos de prueba y versiones anteriores"

# Archivos a MANTENER (esenciales para el sitio funcional)
KEEP_FILES=(
    "index.html"
    "robots.txt" 
    "sitemap.xml"
    "assets/css/minimalista.css"
    "assets/js/minimalista.js"
    "images/pic10.jpg"
    "images/aws-certified-cloud-practitioner.png"
    "images/aws-certified-solutions-architect-associate.png"
    "images/Re-start.png"
)

echo "📋 Archivos que se mantendrán:"
for file in "${KEEP_FILES[@]}"; do
    echo "  ✅ $file"
done

echo ""
echo "🗑️  Eliminando archivos innecesarios..."

# Eliminar archivos de prueba y test
echo "Eliminando archivos de prueba..."
aws s3 rm s3://$BUCKET_NAME/test-simple.html
aws s3 rm s3://$BUCKET_NAME/test-correcciones.html
aws s3 rm s3://$BUCKET_NAME/test-eventos.html
aws s3 rm s3://$BUCKET_NAME/test-final-mobile.html
aws s3 rm s3://$BUCKET_NAME/test-layout-final.html
aws s3 rm s3://$BUCKET_NAME/test-mobile-responsive.html
aws s3 rm s3://$BUCKET_NAME/test-builder-center.html
aws s3 rm s3://$BUCKET_NAME/preview-theme.html

# Eliminar scripts de verificación
echo "Eliminando scripts de verificación..."
aws s3 rm s3://$BUCKET_NAME/verificar-builder-center.sh
aws s3 rm s3://$BUCKET_NAME/verificar-eventos.sh
aws s3 rm s3://$BUCKET_NAME/verificar-imagenes.sh
aws s3 rm s3://$BUCKET_NAME/verificar-layout-corregido.sh
aws s3 rm s3://$BUCKET_NAME/verificar-layout-final.sh
aws s3 rm s3://$BUCKET_NAME/verificar-layout-responsive.sh
aws s3 rm s3://$BUCKET_NAME/verificar-mobile.sh

# Eliminar CSS y JS antiguos
echo "Eliminando archivos CSS/JS antiguos..."
aws s3 rm s3://$BUCKET_NAME/assets/css/dark-theme.css
aws s3 rm s3://$BUCKET_NAME/assets/css/dark-theme-complete.css
aws s3 rm s3://$BUCKET_NAME/assets/css/custom-improvements.css
aws s3 rm s3://$BUCKET_NAME/assets/js/custom-improvements.js
aws s3 rm s3://$BUCKET_NAME/assets/js/mobile-layout.js

# Eliminar HTML antiguos y backups
echo "Eliminando HTML antiguos..."
aws s3 rm s3://$BUCKET_NAME/index-backup.html
aws s3 rm s3://$BUCKET_NAME/index-minimalista.html
aws s3 rm s3://$BUCKET_NAME/elements.html
aws s3 rm s3://$BUCKET_NAME/generic.html

# Eliminar archivos de configuración innecesarios
echo "Eliminando archivos de configuración..."
aws s3 rm s3://$BUCKET_NAME/cloudfront-setup-fixed.json
aws s3 rm s3://$BUCKET_NAME/cloudfront-setup.json.bak

# Eliminar imágenes duplicadas innecesarias
echo "Eliminando imágenes duplicadas..."
aws s3 rm s3://$BUCKET_NAME/images/perfil.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic01.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic02.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic03.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic04.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic05.jpg
aws s3 rm s3://$BUCKET_NAME/images/pic06.jpg

# Eliminar archivos del sistema
echo "Eliminando archivos del sistema..."
aws s3 rm s3://$BUCKET_NAME/.DS_Store
aws s3 rm s3://$BUCKET_NAME/images/.DS_Store
aws s3 rm s3://$BUCKET_NAME/.vscode/settings.json

echo ""
echo "✅ Limpieza completada!"
echo ""
echo "📊 Archivos restantes en S3:"
aws s3 ls s3://$BUCKET_NAME --recursive --human-readable --summarize

echo ""
echo "🔄 Invalidando cache de CloudFront..."
DISTRIBUTION_ID="E258JRD5XKC4VJ"
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

echo ""
echo "🎯 Sitio limpio y optimizado disponible en:"
echo "   🌍 https://hmartinez.info"
echo "   🚀 https://d1e3vi45p7w99p.cloudfront.net"