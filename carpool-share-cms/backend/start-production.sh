#!/bin/sh
# Fix routes order - comment out router modules that override our public endpoints
sed -i '60s/^/\/\/ /' /app/dist/routes/index.js
sed -i '191s/^/\/\/ /' /app/dist/routes/index.js
sed -i '192s/^/\/\/ /' /app/dist/routes/index.js

# Start the application
exec node /app/dist/production-server.js