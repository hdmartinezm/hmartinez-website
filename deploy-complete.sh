#!/bin/bash

# Script maestro para desplegar hmartinez.info completamente
# Ejecuta todos los pasos necesarios en orden

echo "🚀 Iniciando despliegue completo de hmartinez.info..."
echo "=================================================="

# Verificar AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI no está instalado"
    echo "💡 Instalar con: pip install awscli"
    exit 1
fi

# Verificar credenciales AWS
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS CLI no está configurado"
    echo "💡 Configurar con: aws configure"
    exit 1
fi

echo "✅ AWS CLI configurado correctamente"
echo ""

# Paso 1: Desplegar archivos a S3
echo "📋 PASO 1: Desplegando archivos a S3..."
echo "======================================="
chmod +x aws-deployment-commands.sh
./aws-deployment-commands.sh

if [ $? -ne 0 ]; then
    echo "❌ Error en el despliegue a S3"
    exit 1
fi

echo ""
echo "✅ Despliegue a S3 completado"
echo ""

# Paso 2: Verificar si necesita CloudFront
echo "📋 PASO 2: Verificando configuración HTTPS..."
echo "=============================================="

DISTRIBUTION_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Origins.Items[0].DomainName=='hmartinez.info.s3.amazonaws.com'].Id" \
  --output text)

if [ -z "$DISTRIBUTION_ID" ] || [ "$DISTRIBUTION_ID" == "None" ]; then
    echo "⚠️  No tienes CloudFront configurado"
    echo ""
    echo "🔒 Para HTTPS necesitas CloudFront. ¿Quieres configurarlo? (y/n)"
    read -r response
    
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo "📋 PASO 2a: Configurando certificado SSL..."
        echo "==========================================="
        
        # Verificar si ya existe certificado
        CERT_ARN=$(aws acm list-certificates \
          --region us-east-1 \
          --query "CertificateSummaryList[?DomainName=='hmartinez.info'].CertificateArn" \
          --output text)
        
        if [ -z "$CERT_ARN" ]; then
            echo "📜 Solicitando certificado SSL..."
            CERT_ARN=$(aws acm request-certificate \
              --domain-name hmartinez.info \
              --subject-alternative-names www.hmartinez.info \
              --validation-method DNS \
              --region us-east-1 \
              --query 'CertificateArn' \
              --output text)
            
            echo "✅ Certificado solicitado: $CERT_ARN"
            echo ""
            echo "⚠️  IMPORTANTE: Debes validar el certificado en DNS"
            echo "1. Ve a AWS Certificate Manager"
            echo "2. Copia los registros CNAME de validación"
            echo "3. Agrégalos a Route53"
            echo "4. Espera a que el certificado sea validado"
            echo ""
            echo "⏸️  Pausa aquí. Ejecuta este script nuevamente cuando el certificado esté validado."
            exit 0
        else
            echo "✅ Certificado SSL ya existe: $CERT_ARN"
        fi
        
        echo "📋 PASO 2b: Configurando CloudFront..."
        echo "====================================="
        
        # Actualizar configuración de CloudFront con el certificado
        sed -i.bak "s|ACCOUNT-ID:certificate/CERTIFICATE-ID|${CERT_ARN#arn:aws:acm:us-east-1:}|g" cloudfront-setup.json
        
        # Crear distribución de CloudFront
        echo "🌐 Creando distribución de CloudFront..."
        DISTRIBUTION_ID=$(aws cloudfront create-distribution \
          --distribution-config file://cloudfront-setup.json \
          --query 'Distribution.Id' \
          --output text)
        
        echo "✅ CloudFront creado: $DISTRIBUTION_ID"
        echo "⏳ Esperando que CloudFront se despliegue (esto puede tomar 15-20 minutos)..."
        
        aws cloudfront wait distribution-deployed --id $DISTRIBUTION_ID
        echo "✅ CloudFront desplegado correctamente"
    fi
else
    echo "✅ CloudFront ya configurado: $DISTRIBUTION_ID"
fi

echo ""

# Paso 3: Configurar Route53
echo "📋 PASO 3: Configurando DNS en Route53..."
echo "=========================================="
chmod +x route53-setup.sh
./route53-setup.sh

if [ $? -ne 0 ]; then
    echo "⚠️  Error en configuración de Route53 (puede ser normal si no tienes Hosted Zone)"
fi

echo ""

# Paso 4: Verificaciones finales
echo "📋 PASO 4: Verificaciones finales..."
echo "===================================="

echo "🔍 Verificando sitio web..."
if curl -s -o /dev/null -w "%{http_code}" https://hmartinez.info | grep -q "200"; then
    echo "✅ https://hmartinez.info responde correctamente"
else
    echo "⚠️  https://hmartinez.info no responde (puede tomar tiempo en propagarse)"
fi

echo ""
echo "🎉 ¡DESPLIEGUE COMPLETADO!"
echo "========================="
echo ""
echo "🌐 Tu sitio está disponible en:"
echo "   • https://hmartinez.info"
echo "   • https://www.hmartinez.info"
echo ""
echo "📊 Próximos pasos recomendados:"
echo "   1. Configurar Google Analytics (ver analytics-setup.html)"
echo "   2. Registrar en Google Search Console"
echo "   3. Verificar en herramientas de SEO"
echo "   4. Monitorear performance con CloudWatch"
echo ""
echo "🔧 Archivos de configuración creados:"
echo "   • aws-deployment-commands.sh - Para futuras actualizaciones"
echo "   • route53-setup.sh - Para cambios de DNS"
echo "   • cloudfront-setup.json - Configuración de CloudFront"
echo ""
echo "💡 Para futuras actualizaciones, solo ejecuta: ./aws-deployment-commands.sh"