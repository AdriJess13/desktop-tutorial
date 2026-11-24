#!/usr/bin/env bash
# Configuración del repositorio desktop-tutorial.
# Funciona igual en un entorno en la nube (Linux) y en tu ordenador (Linux, macOS o Git Bash en Windows).
# Uso: bash scripts/setup.sh
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Comprobando herramientas"
if ! command -v git >/dev/null 2>&1; then
  echo "ERROR: git no está instalado. Instálalo desde https://git-scm.com/downloads" >&2
  exit 1
fi
echo "    git $(git --version | awk '{print $3}')"

echo "==> Comprobando identidad de git"
if [ -z "$(git config user.name || true)" ] || [ -z "$(git config user.email || true)" ]; then
  echo "    Aviso: falta user.name o user.email. Configúralos con:"
  echo "      git config --global user.name \"Tu Nombre\""
  echo "      git config --global user.email \"tu@correo.com\""
else
  echo "    OK"
fi

echo "==> Comprobando archivos del repositorio"
[ -f README.md ] && echo "    README.md encontrado"

echo "==> Listo. Este repositorio no necesita dependencias, variables ni secretos."
