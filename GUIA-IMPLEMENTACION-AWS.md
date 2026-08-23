# 🚀 Guía de Implementación para hmartinez.info

## ✅ Configuración Específica
- **Bucket S3**: `hmartinez.info` (arn:aws:s3:::hmartinez.info)
- **Región**: us-east-1 (requerida para S3 website hosting)
- **Dominio**: hmartinez.info

## 🎯 Despliegue Rápido (Recomendado)

### Opción 1: Despliegue Automático Completo
```bash
# Hacer ejecutable y ejecutar script maestro
chmod +x deploy-complete.sh
./deploy-complete.sh
```

Este script hace TODO automáticamente:
- ✅ Sube archivos a S3 con headers optimizados
- ✅ Configura bucket para web hosting
- ✅ Detecta/configura CloudFront automáticamente
- ✅ Configura Route53 si existe Hosted Zone
- ✅ Verifica que todo funcione

### Opción 2: Paso a Paso Manual

#### 1. Solo actualizar archivos en S3
```bash
chmod +x aws-deployment-commands.sh
./aws-deployment-commands.sh
```

#### 2. Solo configurar DNS
```bash
chmod +x route53-setup.sh
./route53-setup.sh
```

#### 3. Verificar todo después del despliegue
```bash
chmod +x verify-deployment.sh
./verify-deployment.sh
```

## 🚀 Scripts Creados para tu Bucket

### 📁 `deploy-complete.sh` - Script Maestro
- Ejecuta todo el proceso de despliegue
- Detecta configuraciones existentes
- Configura HTTPS automáticamente
- Maneja errores y da instrucciones claras

### 📁 `aws-deployment-commands.sh` - Actualización S3
- Configurado específicamente para `hmartinez.info`
- Headers de cache optimizados por tipo de archivo
- Detección automática de CloudFront
- Configuración de bucket para web hosting

### 📁 `route53-setup.sh` - Configuración DNS
- Detecta automáticamente tu Hosted Zone
- Configura registros A para dominio y www
- Compatible con S3 directo o CloudFront
- Verificación de propagación DNS

### 📁 `verify-deployment.sh` - Verificación Completa
- Verifica DNS, SSL, URLs
- Chequea performance y SEO
- Valida configuración AWS
- Genera recomendaciones específicas

### 3. Configurar HTTPS (Si no tienes)

#### 3.1 Solicitar Certificado SSL
```bash
# IMPORTANTE: Debe ser en us-east-1 para CloudFront
aws acm request-certificate \
  --domain-name hmartinez.info \
  --subject-alternative-names www.hmartinez.info \
  --validation-method DNS \
  --region us-east-1
```

#### 3.2 Validar Certificado
```bash
# Obtener registros DNS para validación
aws acm describe-certificate \
  --certificate-arn arn:aws:acm:us-east-1:ACCOUNT:certificate/CERT-ID \
  --region us-east-1
```

### 4. Configurar CloudFront

#### 4.1 Crear Distribución
```bash
# Editar cloudfront-setup.json con tus valores
# Luego crear la distribución
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-setup.json
```

#### 4.2 Obtener Domain Name de CloudFront
```bash
aws cloudfront list-distributions \
  --query 'DistributionList.Items[?Comment==`hmartinez.info - Solutions Architect AWS`].DomainName'
```

### 5. Configurar Route53

#### 5.1 Crear Registros A (Alias)
```bash
# Para dominio principal
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "hmartinez.info",
        "Type": "A",
        "AliasTarget": {
          "DNSName": "d1234567890abc.cloudfront.net",
          "EvaluateTargetHealth": false,
          "HostedZoneId": "Z2FDTNDATAQYW2"
        }
      }
    }]
  }'

# Para www
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "www.hmartinez.info",
        "Type": "A",
        "AliasTarget": {
          "DNSName": "d1234567890abc.cloudfront.net",
          "EvaluateTargetHealth": false,
          "HostedZoneId": "Z2FDTNDATAQYW2"
        }
      }
    }]
  }'
```

## 🔧 Configuraciones Adicionales

### Headers de Seguridad
Agregar en CloudFront Functions o Lambda@Edge:
```javascript
// Función para headers de seguridad
function handler(event) {
    var response = event.response;
    var headers = response.headers;
    
    headers['strict-transport-security'] = {value: 'max-age=31536000; includeSubdomains'};
    headers['x-content-type-options'] = {value: 'nosniff'};
    headers['x-frame-options'] = {value: 'DENY'};
    headers['x-xss-protection'] = {value: '1; mode=block'};
    headers['referrer-policy'] = {value: 'strict-origin-when-cross-origin'};
    
    return response;
}
```

### Monitoreo y Alertas
```bash
# Crear alarma para errores 4xx
aws cloudwatch put-metric-alarm \
  --alarm-name "hmartinez-info-4xx-errors" \
  --alarm-description "High 4xx error rate" \
  --metric-name 4xxErrorRate \
  --namespace AWS/CloudFront \
  --statistic Average \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --dimensions Name=DistributionId,Value=E1234567890ABC \
  --evaluation-periods 2
```

## ✅ Verificación

### 1. Verificar HTTPS
```bash
curl -I https://hmartinez.info
```

### 2. Verificar Headers de Seguridad
```bash
curl -I https://hmartinez.info | grep -E "(strict-transport|x-content|x-frame)"
```

### 3. Verificar Performance
```bash
# Usar herramientas como:
# - Google PageSpeed Insights
# - GTmetrix
# - WebPageTest
```

## 🚨 Troubleshooting

### Problemas Comunes
1. **Certificado no válido**: Verificar que esté en us-east-1
2. **DNS no resuelve**: Verificar registros en Route53
3. **Cache issues**: Invalidar CloudFront
4. **403 errors**: Verificar permisos del bucket S3

### Comandos de Diagnóstico
```bash
# Verificar DNS
dig hmartinez.info
nslookup hmartinez.info

# Verificar SSL
openssl s_client -connect hmartinez.info:443 -servername hmartinez.info

# Verificar headers
curl -I https://hmartinez.info
```

## 💰 Optimización de Costos

### Configuraciones Recomendadas
- **S3**: Usar Intelligent Tiering para archivos antiguos
- **CloudFront**: Price Class 100 (solo NA/Europa)
- **Route53**: Usar Health Checks solo si es necesario

### Monitoreo de Costos
```bash
# Ver costos por servicio
aws ce get-cost-and-usage \
  --time-period Start=2025-01-01,End=2025-01-31 \
  --granularity MONTHLY \
  --metrics BlendedCost \
  --group-by Type=DIMENSION,Key=SERVICE
```

---

**Nota**: Reemplaza todos los valores de ejemplo (ACCOUNT-ID, CERT-ID, etc.) con tus valores reales antes de ejecutar los comandos.