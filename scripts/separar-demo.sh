#!/usr/bin/env bash
# Prepara una copia del código para publicarla como segunda demo en GitHub Pages (por ejemplo /auro-mejora/).
# Las dos demos viven en el mismo sitio (darkronier.github.io), así que compartirían la base del navegador
# (IndexedDB), la sesión y los borradores. Esto cambia el prefijo «chipa-tia-» de esas claves por
# «chipa-tia-<sufijo>-» para que cada demo tenga lo suyo. Uso: scripts/separar-demo.sh <carpeta> <sufijo>
set -euo pipefail
carpeta="$1"
sufijo="$2"
archivos=(
  src/demo/servidor.ts           # base de la demo (IndexedDB)
  src/cliente/api.ts             # sesión
  src/cliente/borrador-compra.ts
  src/cliente/borrador-venta.ts
  src/components/Layout.tsx
  src/pages/Configuracion.tsx
  src/pages/caja/Mesas.tsx
  src/pages/admin/Reportes.tsx
)
for a in "${archivos[@]}"; do
  f="$carpeta/$a"
  [ -f "$f" ] || continue
  sed -i -E "s/(['\`])chipa-tia-/\1chipa-tia-${sufijo}-/g" "$f"
done
# La base y la sesión son lo imprescindible: si no se pudieron separar, no se publica.
grep -q "'chipa-tia-${sufijo}-demo'" "$carpeta/src/demo/servidor.ts"
grep -q "'chipa-tia-${sufijo}-token'" "$carpeta/src/cliente/api.ts"
echo "Demo separada con el prefijo chipa-tia-${sufijo}-"
