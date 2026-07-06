#!/bin/bash
# ==============================================================================
# AWS Serverless Application Deployment Script (Bash)
# ==============================================================================
set -e

echo "Step 1: Building Serverless Application Packages..."
sam build --template-file template.yaml

echo ""
echo "Step 2: Deploying to AWS Cloud..."
sam deploy --guided --stack-name serverless-ecommerce-stack

echo ""
echo "Deployment finished! Check 'ApiGatewayRootUrl' in the Outputs for your live REST API URL."
