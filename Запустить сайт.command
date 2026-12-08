#!/bin/zsh
cd -- "${0:A:h}" || exit 1
if ! command -v npm >/dev/null 2>&1; then
  echo "Для запуска нужен Node.js 22.12 или новее: https://nodejs.org/"
  read -k 1
  exit 1
fi
if [ ! -d "node_modules/vite" ]; then
  npm ci || exit 1
fi
echo "Сайт: http://127.0.0.1:4173/"
echo "Чтобы остановить сервер, нажмите Control + C."
npm run dev -- --open
