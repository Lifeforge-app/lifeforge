#!/bin/sh
set -e

mkdir -p "${FILE_STORAGE_LOCAL_PATH:-/data/storage}"

nginx

cd /app
exec node apps/api/dist/server.js
