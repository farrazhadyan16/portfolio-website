#!/bin/sh
# Starts as root only to hand the uploads volume to the "app" user (older
# volumes belong to root), then runs the server as that user.
set -e
if [ "$(id -u)" = 0 ]; then
    mkdir -p "$UPLOAD_PATH"
    chown -R app:app "$UPLOAD_PATH"
    exec su-exec app "$@"
fi
exec "$@"
