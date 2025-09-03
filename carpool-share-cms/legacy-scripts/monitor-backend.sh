#!/bin/bash
# Backend health check and restart script

check_and_restart() {
    # Check if container is running
    if ! docker ps | grep -q carpool-backend; then
        echo "$(date): Backend container not running, starting..."
        docker start carpool-backend
        sleep 10
    fi
    
    # Check health endpoint
    if ! curl -s -f http://localhost:3001/api/v1/health > /dev/null 2>&1; then
        echo "$(date): Backend health check failed, restarting..."
        docker restart carpool-backend
        sleep 10
    fi
}

# Run check
check_and_restart

# Optional: Add to crontab for periodic checks
# */5 * * * * /data/sufe/cms/carpool-share-cms/monitor-backend.sh >> /var/log/carpool-monitor.log 2>&1