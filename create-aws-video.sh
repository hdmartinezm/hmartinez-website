#!/bin/bash

# 🎬 Script para crear video interactivo del diagrama AWS
# Autor: Asistente AI para hmartinez.info
# Fecha: $(date)

echo "🚀 Creando video interactivo del diagrama AWS para hmartinez.info"
echo "=================================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para mostrar mensajes con colores
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si estamos en el directorio correcto
if [ ! -f "index.html" ]; then
    print_error "No se encontró index.html. Ejecuta este script desde el directorio raíz del proyecto."
    exit 1
fi

print_status "Verificando archivos del proyecto..."

# Crear directorio para videos si no existe
if [ ! -d "videos" ]; then
    mkdir videos
    print_success "Directorio 'videos' creado"
fi

# Verificar que los archivos HTML fueron creados
files_to_check=(
    "aws-diagram-interactive.html"
    "aws-diagram-advanced.html"
    "generate-aws-video.html"
)

for file in "${files_to_check[@]}"; do
    if [ -f "$file" ]; then
        print_success "✅ $file encontrado"
    else
        print_error "❌ $file no encontrado"
        exit 1
    fi
done

# Función para abrir archivos en el navegador
open_in_browser() {
    local file=$1
    local description=$2
    
    print_status "Abriendo $description..."
    
    # Detectar el sistema operativo y abrir el navegador apropiado
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open "$file"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        xdg-open "$file"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
        # Windows
        start "$file"
    else
        print_warning "Sistema operativo no reconocido. Abre manualmente: $file"
    fi
}

# Menú interactivo
show_menu() {
    echo ""
    echo "🎬 ¿Qué tipo de video quieres crear?"
    echo "=================================="
    echo "1) 📱 Diagrama Interactivo Simple (Recomendado para principiantes)"
    echo "2) 🎥 Diagrama Avanzado con Controles de Video"
    echo "3) 🎞️  Generador de Video Descargable (Canvas + WebM)"
    echo "4) 🌐 Abrir todos los archivos"
    echo "5) 📊 Ver métricas del proyecto actual"
    echo "6) 🚀 Desplegar a AWS (ejecutar deploy-complete.sh)"
    echo "7) ❌ Salir"
    echo ""
    read -p "Selecciona una opción (1-7): " choice
}

# Función para mostrar métricas del proyecto
show_metrics() {
    print_status "📊 Métricas del proyecto hmartinez.info"
    echo "========================================"
    
    # Contar archivos
    html_files=$(find . -name "*.html" | wc -l)
    css_files=$(find . -name "*.css" | wc -l)
    js_files=$(find . -name "*.js" | wc -l)
    sh_files=$(find . -name "*.sh" | wc -l)
    
    echo "📄 Archivos HTML: $html_files"
    echo "🎨 Archivos CSS: $css_files"
    echo "⚡ Archivos JavaScript: $js_files"
    echo "🔧 Scripts Shell: $sh_files"
    
    # Tamaño del proyecto
    project_size=$(du -sh . | cut -f1)
    echo "📦 Tamaño del proyecto: $project_size"
    
    # Verificar si hay archivos AWS
    if [ -f "aws-deployment-commands.sh" ]; then
        echo "☁️  Configuración AWS: ✅ Presente"
    else
        echo "☁️  Configuración AWS: ❌ No encontrada"
    fi
    
    # Verificar imágenes
    image_count=$(find images -name "*.jpg" -o -name "*.png" -o -name "*.gif" 2>/dev/null | wc -l)
    echo "🖼️  Imágenes: $image_count archivos"
    
    echo ""
}

# Función para crear un README del video
create_video_readme() {
    cat > videos/README.md << EOF
# 🎬 Videos Interactivos AWS - hmartinez.info

Este directorio contiene los videos y diagramas interactivos de la arquitectura AWS.

## 📁 Archivos Disponibles

### 1. Diagrama Interactivo Simple
- **Archivo**: \`../aws-diagram-interactive.html\`
- **Descripción**: Diagrama básico con animaciones y información de servicios
- **Ideal para**: Presentaciones, demos rápidas

### 2. Diagrama Avanzado con Controles
- **Archivo**: \`../aws-diagram-advanced.html\`
- **Descripción**: Video interactivo con timeline, capítulos y métricas
- **Ideal para**: Tutoriales detallados, documentación técnica

### 3. Generador de Video Descargable
- **Archivo**: \`../generate-aws-video.html\`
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
Fecha: $(date)
EOF

    print_success "📝 README creado en videos/README.md"
}

# Bucle principal del menú
while true; do
    show_menu
    
    case $choice in
        1)
            print_status "Abriendo Diagrama Interactivo Simple..."
            open_in_browser "aws-diagram-interactive.html" "Diagrama Interactivo Simple"
            print_success "✅ Diagrama abierto. Haz clic en los servicios para ver información detallada."
            ;;
        2)
            print_status "Abriendo Diagrama Avanzado con Controles de Video..."
            open_in_browser "aws-diagram-advanced.html" "Diagrama Avanzado"
            print_success "✅ Video interactivo abierto. Usa los controles de timeline para navegar."
            ;;
        3)
            print_status "Abriendo Generador de Video Descargable..."
            open_in_browser "generate-aws-video.html" "Generador de Video"
            print_success "✅ Generador abierto. Configura parámetros y haz clic en 'Generar Video'."
            ;;
        4)
            print_status "Abriendo todos los archivos..."
            open_in_browser "aws-diagram-interactive.html" "Diagrama Simple"
            sleep 2
            open_in_browser "aws-diagram-advanced.html" "Diagrama Avanzado"
            sleep 2
            open_in_browser "generate-aws-video.html" "Generador de Video"
            print_success "✅ Todos los archivos abiertos en pestañas separadas."
            ;;
        5)
            show_metrics
            ;;
        6)
            if [ -f "deploy-complete.sh" ]; then
                print_status "🚀 Ejecutando despliegue completo a AWS..."
                chmod +x deploy-complete.sh
                ./deploy-complete.sh
            else
                print_error "❌ No se encontró deploy-complete.sh"
            fi
            ;;
        7)
            print_success "👋 ¡Gracias por usar el generador de videos AWS!"
            break
            ;;
        *)
            print_error "❌ Opción no válida. Por favor selecciona 1-7."
            ;;
    esac
    
    echo ""
    read -p "Presiona Enter para continuar..."
done

# Crear README si no existe
if [ ! -f "videos/README.md" ]; then
    create_video_readme
fi

print_success "🎬 ¡Proceso completado!"
print_status "📁 Archivos creados:"
echo "   • aws-diagram-interactive.html (Diagrama básico)"
echo "   • aws-diagram-advanced.html (Video avanzado)"
echo "   • generate-aws-video.html (Generador descargable)"
echo "   • videos/README.md (Documentación)"

print_status "💡 Próximos pasos:"
echo "   1. Abre cualquiera de los archivos HTML en tu navegador"
echo "   2. Personaliza colores, textos o animaciones según necesites"
echo "   3. Usa el generador para crear videos descargables"
echo "   4. Comparte los diagramas en presentaciones o documentación"

echo ""
print_success "🚀 ¡Tu video interactivo del diagrama AWS está listo!"