#!/bin/sh
# Health check script for Docker
curl -f http://localhost:3001/health || exit 1