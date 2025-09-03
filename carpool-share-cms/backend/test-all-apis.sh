#!/bin/bash

# API Testing Script for Carpool Share CMS
# This script tests all API endpoints to ensure they are working correctly

BASE_URL="http://localhost:3001/api/v1"
EMAIL="admin@cms.yun7.de"
PASSWORD="admin123"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print test results
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ $2${NC}"
    else
        echo -e "${RED}✗ $2${NC}"
        echo "  Response: $3"
    fi
}

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3
    local data=$4
    local expected_status=${5:-200}
    
    if [ "$method" = "GET" ]; then
        if [ -z "$TOKEN" ]; then
            response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer $TOKEN" "$BASE_URL$endpoint")
        fi
    elif [ "$method" = "POST" ]; then
        if [ -z "$TOKEN" ]; then
            response=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint")
        fi
    elif [ "$method" = "PUT" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint")
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE -H "Authorization: Bearer $TOKEN" "$BASE_URL$endpoint")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" = "$expected_status" ]; then
        print_result 0 "$description (HTTP $http_code)"
        echo "  Response: $body" | jq -c '.' 2>/dev/null || echo "  Response: $body"
    else
        print_result 1 "$description (Expected: $expected_status, Got: $http_code)"
        echo "  Response: $body" | jq -c '.' 2>/dev/null || echo "  Response: $body"
    fi
    echo
}

echo "=== Carpool Share CMS API Testing ==="
echo

# 1. Test Health Check
echo -e "${YELLOW}1. Testing Health Check APIs${NC}"
test_endpoint "GET" "/health" "Health Check"

# 2. Test Authentication APIs
echo -e "${YELLOW}2. Testing Authentication APIs${NC}"
test_endpoint "POST" "/auth/login" "Login" "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"adminAccess\":true}"

# Extract token from login response
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"adminAccess\":true}" "$BASE_URL/auth/login")
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
USER_ID=$(echo $LOGIN_RESPONSE | jq -r '.data.user.id')

test_endpoint "POST" "/auth/register" "Register (should fail - already exists)" "{\"email\":\"test@example.com\",\"password\":\"password123\",\"name\":\"Test User\"}" 400
test_endpoint "GET" "/auth/profile" "Get Profile"
test_endpoint "POST" "/auth/refresh-token" "Refresh Token" "{\"refreshToken\":\"dummy-token\"}" 401
test_endpoint "POST" "/auth/forgot-password" "Forgot Password" "{\"email\":\"$EMAIL\"}"

# 3. Test Product APIs
echo -e "${YELLOW}3. Testing Product APIs${NC}"
test_endpoint "GET" "/products" "Get Products"
test_endpoint "GET" "/products?category=streaming" "Get Products by Category"
PRODUCT_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/products" | jq -r '.data.products[0].id')
test_endpoint "GET" "/products/$PRODUCT_ID" "Get Product by ID"

# 4. Test Carpool APIs
echo -e "${YELLOW}4. Testing Carpool APIs${NC}"
test_endpoint "GET" "/carpools" "Get Carpools"
test_endpoint "GET" "/carpools?status=active" "Get Active Carpools"
CARPOOL_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/carpools" | jq -r '.data.carpools[0].id')
test_endpoint "GET" "/carpools/$CARPOOL_ID" "Get Carpool by ID"
test_endpoint "POST" "/carpools/$CARPOOL_ID/join" "Join Carpool" "{}"
test_endpoint "POST" "/carpools/$CARPOOL_ID/leave" "Leave Carpool" "{}"

# 5. Test Payment APIs
echo -e "${YELLOW}5. Testing Payment APIs${NC}"
test_endpoint "GET" "/payments" "Get Payments"
test_endpoint "POST" "/payments/create-checkout" "Create Checkout Session" "{\"carpoolId\":\"$CARPOOL_ID\",\"paymentMethod\":\"stripe\"}"

# 6. Test Transaction APIs
echo -e "${YELLOW}6. Testing Transaction APIs${NC}"
test_endpoint "GET" "/transactions" "Get Transactions"
test_endpoint "GET" "/transactions?status=success" "Get Successful Transactions"

# 7. Test User APIs
echo -e "${YELLOW}7. Testing User APIs${NC}"
test_endpoint "GET" "/users" "Get Users (Admin)"
test_endpoint "GET" "/users/profile" "Get My Profile"
test_endpoint "GET" "/users/my-carpools" "Get My Carpools"
test_endpoint "GET" "/users/my-payments" "Get My Payments"
test_endpoint "PUT" "/users/profile" "Update Profile" "{\"name\":\"Admin Updated\"}"

# 8. Test Statistics APIs
echo -e "${YELLOW}8. Testing Statistics APIs${NC}"
test_endpoint "GET" "/statistics/overview" "Statistics Overview"
test_endpoint "GET" "/statistics/revenue" "Revenue Statistics"
test_endpoint "GET" "/statistics/revenue?period=7d" "Revenue Statistics (7 days)"
test_endpoint "GET" "/statistics/user-growth" "User Growth Statistics"
test_endpoint "GET" "/statistics/carpool-stats" "Carpool Statistics"

# 9. Test Admin APIs
echo -e "${YELLOW}9. Testing Admin APIs${NC}"
test_endpoint "GET" "/admin/dashboard" "Admin Dashboard"
test_endpoint "GET" "/admin/users" "Admin Get Users"
test_endpoint "GET" "/admin/carpools" "Admin Get Carpools"
test_endpoint "GET" "/admin/payments" "Admin Get Payments"
test_endpoint "GET" "/admin/products" "Admin Get Products"

# 10. Test Settings APIs
echo -e "${YELLOW}10. Testing Settings APIs${NC}"
test_endpoint "GET" "/settings" "Get Settings"
test_endpoint "GET" "/settings/public" "Get Public Settings"
test_endpoint "PUT" "/settings" "Update Settings" "{\"siteName\":\"Carpool Share CMS\"}"

# 11. Test System APIs
echo -e "${YELLOW}11. Testing System APIs${NC}"
test_endpoint "GET" "/system/info" "System Info"
test_endpoint "GET" "/system/health" "System Health"

# 12. Test Queue APIs
echo -e "${YELLOW}12. Testing Queue APIs${NC}"
test_endpoint "GET" "/queues/status" "Queue Status"

echo -e "${YELLOW}=== Testing Complete ===${NC}"