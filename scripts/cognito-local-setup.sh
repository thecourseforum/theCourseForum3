#!/usr/bin/env bash
# cognito-local-setup.sh
#
# Creates a user pool, app client, and confirmed test user in cognito-local.
# Requires: aws CLI, cognito-local running on localhost:9229.
#
# Usage:
#   ./scripts/cognito-local-setup.sh
#
# After running, update .env with the output COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID.

set -euo pipefail

ENDPOINT="http://localhost:9229"
REGION="us-east-1"

echo "==> Creating user pool..."
POOL_RESULT=$(aws cognito-idp create-user-pool \
    --endpoint-url "$ENDPOINT" \
    --region "$REGION" \
    --pool-name "tcf-local" \
    --username-attributes "email" \
    --auto-verified-attributes "email" \
    --policies '{"PasswordPolicy":{"MinimumLength":8,"RequireUppercase":true,"RequireLowercase":true,"RequireNumbers":true,"RequireSymbols":true}}' \
    --schema '[{"Name":"email","Required":true,"Mutable":true},{"Name":"given_name","Required":false,"Mutable":true},{"Name":"family_name","Required":false,"Mutable":true}]' \
    --output json)

POOL_ID=$(echo "$POOL_RESULT" | python3 -c "import sys,json; print(json.load(sys.stdin)['UserPool']['Id'])")
echo "    Pool ID: $POOL_ID"

echo "==> Creating app client..."
CLIENT_RESULT=$(aws cognito-idp create-user-pool-client \
    --endpoint-url "$ENDPOINT" \
    --region "$REGION" \
    --user-pool-id "$POOL_ID" \
    --client-name "tcf-local-client" \
    --explicit-auth-flows "ALLOW_USER_PASSWORD_AUTH" "ALLOW_REFRESH_TOKEN_AUTH" \
    --output json)

CLIENT_ID=$(echo "$CLIENT_RESULT" | python3 -c "import sys,json; print(json.load(sys.stdin)['UserPoolClient']['ClientId'])")
echo "    Client ID: $CLIENT_ID"

# UVA computing IDs are the user's initials, a numeral, then one to three
# letters; mst3k is the example UVA's own policies use (mst3k@virginia.edu).
echo "==> Creating test user (mst3k@virginia.edu / Test1234!)..."
aws cognito-idp sign-up \
    --endpoint-url "$ENDPOINT" \
    --region "$REGION" \
    --client-id "$CLIENT_ID" \
    --username "mst3k@virginia.edu" \
    --password "Test1234!" \
    --user-attributes Name=email,Value=mst3k@virginia.edu Name=given_name,Value=Test Name=family_name,Value=User \
    --output json > /dev/null

echo "==> Confirming test user..."
aws cognito-idp admin-confirm-sign-up \
    --endpoint-url "$ENDPOINT" \
    --region "$REGION" \
    --user-pool-id "$POOL_ID" \
    --username "mst3k@virginia.edu" \
    --output json

# admin-confirm-sign-up does not verify the email, and the app only accepts
# ID tokens whose email_verified claim is true.
echo "==> Marking test user's email as verified..."
aws cognito-idp admin-update-user-attributes \
    --endpoint-url "$ENDPOINT" \
    --region "$REGION" \
    --user-pool-id "$POOL_ID" \
    --username "mst3k@virginia.edu" \
    --user-attributes Name=email_verified,Value=true \
    --output json

echo ""
echo "=========================================="
echo "  cognito-local setup complete!"
echo "=========================================="
echo ""
echo "Add to your .env:"
echo "  COGNITO_USER_POOL_ID=$POOL_ID"
echo "  COGNITO_CLIENT_ID=$CLIENT_ID"
echo "  COGNITO_REGION=$REGION"
echo "  COGNITO_ENDPOINT=$ENDPOINT"
echo ""
echo "Test credentials:"
echo "  Email:    mst3k@virginia.edu"
echo "  Password: Test1234!"
echo ""
