#!/bin/bash

# API Testing Script Summary for Carpool Share CMS

BASE_URL="http://localhost:3001/api/v1"
EMAIL="admin@cms.yun7.de"
PASSWORD="admin123"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Test counters
total_tests=0
passed_tests=0
failed_tests=0

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3
    local data=$4
    local expected_status=${5:-200}
    
    total_tests=$((total_tests + 1))
    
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
        passed_tests=$((passed_tests + 1))
        echo -ne "${GREEN}.${NC}"
    else
        failed_tests=$((failed_tests + 1))
        echo -ne "${RED}F${NC}"
        echo ""
        echo "  ${RED}✗${NC} $description (Expected: $expected_status, Got: $http_code)"
        echo "  Response: $(echo "$body" | jq -c '.' 2>/dev/null || echo "$body")"
    fi
}

echo "=== Carpool Share CMS API Testing Summary ==="
echo

# Get auth token
echo -n "Getting auth token... "
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"adminAccess\":true}" "$BASE_URL/auth/login")
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
USER_ID=$(echo $LOGIN_RESPONSE | jq -r '.data.user.id')
echo "done"
echo

echo -n "Testing APIs: "

# 1. Health Check APIs
test_endpoint "GET" "/health" "Health Check"

# 2. Authentication APIs
test_endpoint "POST" "/auth/login" "Login" "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"adminAccess\":true}"
test_endpoint "POST" "/auth/register" "Register (should fail)" "{\"email\":\"newuser@example.com\",\"password\":\"password123\",\"name\":\"New User\"}"
test_endpoint "GET" "/auth/profile" "Get Profile"
test_endpoint "POST" "/auth/refresh-token" "Refresh Token" "{\"refreshToken\":\"dummy-token\"}" 401
test_endpoint "POST" "/auth/forgot-password" "Forgot Password" "{\"email\":\"$EMAIL\"}"
test_endpoint "GET" "/auth/verify-email?token=invalid" "Verify Email (invalid)" "" 400

# 3. Product APIs
test_endpoint "GET" "/products" "Get Products"
test_endpoint "GET" "/products?category=streaming" "Get Products by Category"
PRODUCT_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/products" | jq -r '.data.products[0].id')
test_endpoint "GET" "/products/$PRODUCT_ID" "Get Product by ID"

# 4. Carpool APIs  
test_endpoint "GET" "/carpools" "Get Carpools"
test_endpoint "GET" "/carpools?status=active" "Get Active Carpools"
CARPOOL_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/carpools" | jq -r '.data.carpools[0].id')
test_endpoint "GET" "/carpools/$CARPOOL_ID" "Get Carpool by ID"
test_endpoint "POST" "/carpools/$CARPOOL_ID/join" "Join Carpool" "{}"
test_endpoint "POST" "/carpools/$CARPOOL_ID/leave" "Leave Carpool" "{}"

# 5. Payment APIs
test_endpoint "GET" "/payments" "Get Payments"
test_endpoint "POST" "/payments/create-checkout" "Create Checkout" "{\"carpoolId\":\"$CARPOOL_ID\",\"paymentMethod\":\"stripe\"}"

# 6. Transaction APIs  
test_endpoint "GET" "/transactions" "Get Transactions"
test_endpoint "GET" "/transactions?status=success" "Get Successful Transactions"

# 7. User APIs
test_endpoint "GET" "/users" "Get Users"
test_endpoint "GET" "/users/profile" "Get My Profile"
test_endpoint "GET" "/users/my-carpools" "Get My Carpools"
test_endpoint "GET" "/users/my-payments" "Get My Payments"

# 8. Statistics APIs
test_endpoint "GET" "/statistics/overview" "Statistics Overview"
test_endpoint "GET" "/statistics/revenue" "Revenue Statistics"
test_endpoint "GET" "/statistics/user-growth" "User Growth Statistics"
test_endpoint "GET" "/statistics/carpool-stats" "Carpool Statistics"

# 9. Admin APIs
test_endpoint "GET" "/admin/dashboard" "Admin Dashboard"
test_endpoint "GET" "/admin/users" "Admin Get Users"
test_endpoint "GET" "/admin/carpools" "Admin Get Carpools"
test_endpoint "GET" "/admin/payments" "Admin Get Payments"

# 10. Settings APIs
test_endpoint "GET" "/settings" "Get Settings"
test_endpoint "GET" "/settings/public" "Get Public Settings"

# 11. System APIs
test_endpoint "GET" "/system/info" "System Info"
test_endpoint "GET" "/system/health" "System Health"

# 12. Queue APIs
test_endpoint "GET" "/queues/status" "Queue Status"

echo
echo
echo "=== Test Summary ==="
echo "Total tests: $total_tests"
echo -e "${GREEN}Passed: $passed_tests${NC}"
echo -e "${RED}Failed: $failed_tests${NC}"
echo
if [ $failed_tests -eq 0 ]; then
    echo -e "${GREEN}All API tests passed! ✓${NC}"
else
    echo -e "${RED}Some tests failed. See details above.${NC}"
fi