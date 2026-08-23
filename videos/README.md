# 🎬 Videos Interactivos AWS - hmartinez.info

Este directorio contiene los videos y diagramas interactivos de la arquitectura AWS.

## 📁 Archivos Disponibles

### 1. Diagrama Interactivo Simple
- **Archivo**: `../aws-diagram-interactive.html`
- **Descripción**: Diagrama básico con animaciones y información de servicios
- **Ideal para**: Presentaciones, demos rápidas

### 2. Diagrama Avanzado con Controles
- **Archivo**: `../aws-diagram-advanced.html`
- **Descripción**: Video interactivo con timeline, capítulos y métricas
- **Ideal para**: Tutoriales detallados, documentación técnica

### 3. Generador de Video Descargable
- **Archivo**: `../generate-aws-video.html`
- **Descripción**: Genera videos WebM descargables usando Canvas
- **Ideal para**: Crear videos para YouTube, presentaciones offline

## 🚀 Arquitectura Mostrada

La arquitectura incluye:

- **👤 Usuario**: Punto de entrada
- **🌐 Route53**: DNS management
- **🔒 ACM**: Certificados SSL gratuitos
- **⚡ CloudFront**: CDN global
- **🪣 S3**: Almacenamiento estático
- **⚡ Lambda@Edge**: Funciones en el borde
- **📊 CloudWatch**: Monitoreo y métricas

## 🎯 Flujo de Datos

1. Usuario accede a hmartinez.info
2. Route53 resuelve DNS → CloudFront
3. CloudFront verifica cache y SSL (ACM)
4. Si no hay cache → S3 bucket
5. Lambda@Edge procesa respuesta
6. CloudWatch monitorea todo el flujo

## 💡 Uso Recomendado

- **Para presentaciones**: Usar diagrama avanzado
- **Para documentación**: Usar diagrama interactivo
- **Para videos offline**: Usar generador de video

## 🔧 Personalización

Todos los archivos son editables y permiten:
- Cambiar colores y estilos
- Modificar textos y descripciones
- Ajustar animaciones y tiempos
- Añadir nuevos servicios AWS

---
Generado automáticamente por create-aws-video.sh
Fecha: Sun Jan 11 19:30:32 CST 2026
