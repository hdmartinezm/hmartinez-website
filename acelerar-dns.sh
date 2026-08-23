#!/bin/bash

# Script para acelerar la propagación DNS de hmartinez.info

echo "🚀 Acelerando propagación DNS para hmartinez.info..."
echo "=================================================="

# Detectar sistema operativo
OS=$(uname -s)

# Función para limpiar cache DNS
flush_dns_cache() {
    echo "🔄 Limpiando cache DNS local..."
    
    case $OS in
        "Darwin") # macOS
            sudo dscacheutil -flushcache
            sudo killall -HUP mDNSResponder
            echo "✅ Cache DNS limpiado en macOS"
            ;;
        "Linux")
            # Ubuntu/Debian
            if command -v systemd-resolve &> /dev/null; then
                sudo systemd-resolve --flush-caches
                echo "✅ Cache DNS limpiado en Ubuntu/Debian"
            # CentOS/RHEL
            elif command -v systemctl &> /dev/null; then
                sudo systemctl restart NetworkManager
                echo "✅ Cache DNS limpiado en CentOS/RHEL"
            else
                echo "⚠️  Sistema Linux no reconocido, limpieza manual requerida"
            fi
            ;;
        "MINGW"*|"CYGWIN"*) # Windows
            echo "💡 En Windows, ejecuta: ipconfig /flushdns"
            ;;
        *)
            echo "⚠️  Sistema operativo no reconocido: $OS"
            ;;
    esac
}

# Función para verificar propagación en múltiples DNS
check_dns_propagation() {
    echo ""
    echo "🔍 Verificando propagación en servidores DNS globales..."
    echo "======================================================"
    
    # Lista de servidores DNS importantes
    declare -A dns_servers=(
        ["Google Primary"]="8.8.8.8"
        ["Google Secondary"]="8.8.4.4"
        ["Cloudflare Primary"]="1.1.1.1"
        ["Cloudflare Secondary"]="1.0.0.1"
        ["OpenDNS Primary"]="208.67.222.222"
        ["OpenDNS Secondary"]="208.67.220.220"
        ["Quad9"]="9.9.9.9"
    )
    
    for name in "${!dns_servers[@]}"; do
        server="${dns_servers[$name]}"
        echo -n "Verificando $name ($server)... "
        
        if timeout 5 dig @$server +short hmartinez.info | grep -q "52.222.205"; then
            echo "✅ Propagado"
        else
            echo "❌ No propagado"
        fi
    done
}

# Función para verificar conectividad HTTPS
check_https_connectivity() {
    echo ""
    echo "🔒 Verificando conectividad HTTPS..."
    echo "==================================="
    
    echo -n "Verificando https://hmartinez.info... "
    if curl -s -I --max-time 10 https://hmartinez.info | grep -q "HTTP/2 200"; then
        echo "✅ Funcionando"
        
        # Verificar tiempo de respuesta
        response_time=$(curl -o /dev/null -s -w "%{time_total}" https://hmartinez.info)
        echo "⚡ Tiempo de respuesta: ${response_time}s"
        
        # Verificar SSL
        echo -n "Verificando certificado SSL... "
        if echo | openssl s_client -connect hmartinez.info:443 -servername hmartinez.info 2>/dev/null | grep -q "Verify return code: 0"; then
            echo "✅ Válido"
        else
            echo "⚠️  Verificar certificado"
        fi
    else
        echo "❌ No accesible aún"
    fi
}

# Función para verificar desde diferentes ubicaciones
check_global_propagation() {
    echo ""
    echo "🌍 Verificando propagación global..."
    echo "==================================="
    echo "💡 Verifica manualmente en:"
    echo "   • https://dnschecker.org/#A/hmartinez.info"
    echo "   • https://www.whatsmydns.net/#A/hmartinez.info"
    echo "   • https://dns.google/query?name=hmartinez.info&type=A"
}

# Función para optimizar configuración local
optimize_local_dns() {
    echo ""
    echo "⚙️ Optimizaciones adicionales..."
    echo "==============================="
    
    case $OS in
        "Darwin") # macOS
            echo "💡 Para macOS, considera cambiar DNS a:"
            echo "   • Primario: 8.8.8.8 (Google)"
            echo "   • Secundario: 1.1.1.1 (Cloudflare)"
            echo ""
            echo "🔧 Cambiar en: Preferencias del Sistema > Red > Avanzado > DNS"
            ;;
        "Linux")
            echo "💡 Para Linux, edita /etc/resolv.conf:"
            echo "   nameserver 8.8.8.8"
            echo "   nameserver 1.1.1.1"
            ;;
    esac
}

# Ejecutar todas las funciones
flush_dns_cache
sleep 2
check_dns_propagation
check_https_connectivity
check_global_propagation
optimize_local_dns

echo ""
echo "🎯 Resumen de Aceleración DNS:"
echo "=============================="
echo "✅ Cache DNS local limpiado"
echo "✅ Verificación en múltiples servidores DNS"
echo "✅ Conectividad HTTPS verificada"
echo ""
echo "⏰ Si aún no funciona completamente:"
echo "   1. Espera 5-10 minutos más"
echo "   2. Ejecuta este script nuevamente"
echo "   3. Verifica en https://dnschecker.org"
echo ""
echo "🚀 Tu sitio debería estar disponible en:"
echo "   • https://hmartinez.info"
echo "   • https://d1e3vi45p7w99p.cloudfront.net (siempre funciona)"