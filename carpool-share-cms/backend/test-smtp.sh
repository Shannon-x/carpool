#!/bin/bash

# Test SMTP configuration
BASE_URL="http://localhost:3001/api/v1"
EMAIL="admin@cms.yun7.de"
PASSWORD="admin123"

echo "=== Testing SMTP Configuration ==="

# Get auth token
echo -n "Getting auth token... "
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"adminAccess\":true}" \
  "$BASE_URL/auth/login")
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
echo "done"

# Test forgot password (sends email)
echo -e "\n1. Testing forgot password email..."
curl -X POST -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\"}" \
  "$BASE_URL/auth/forgot-password" | jq '.'

# Test system SMTP test endpoint
echo -e "\n2. Testing system SMTP test..."
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"host\":\"smtp.email.us-phoenix-1.oci.oraclecloud.com\",\"port\":587,\"secure\":false,\"user\":\"ocid1.user.oc1..aaaaaaaabyf7wwdopdk2kz36lyehuuo6gufrru53tsmvzd4fbkvzv54wqa4q@ocid1.tenancy.oc1..aaaaaaaa6kue34cyyzyzxhivippyol2iw5dyyq65me3yrhxrxswdsytpfguq.tn.com\",\"password\":\"J.Mq\$XI>p(w-1zH88c5r\",\"testEmail\":\"$EMAIL\"}" \
  "$BASE_URL/system/test-smtp" | jq '.'

# Test settings email test endpoint  
echo -e "\n3. Testing settings email test..."
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\"}" \
  "$BASE_URL/settings/email/test" | jq '.'