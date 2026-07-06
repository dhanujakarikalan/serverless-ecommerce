# ==============================================================================
# AWS Serverless Application Deployment Script (PowerShell for Windows)
# ==============================================================================
# This script uses the AWS Serverless Application Model (SAM) CLI to build and
# deploy your entire backend architecture (DynamoDB, Lambda, API Gateway).
#
# Prerequisite: Make sure you have installed AWS SAM CLI and run `aws configure`.
# ==============================================================================

Write-Host "Step 1: Building Serverless Application Packages..." -ForegroundColor Cyan
sam build --template-file template.yaml

if ($LASTEXITCODE -ne 0) {
    Write-Host "SAM Build failed! Please check syntax or Python dependencies." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "`nStep 2: Deploying to AWS Cloud (Guided Setup for first deployment)..." -ForegroundColor Cyan
# --guided prompts you for stack name, AWS region, and creates required IAM roles automatically.
sam deploy --guided --stack-name serverless-ecommerce-stack

Write-Host "`nDeployment process finished!" -ForegroundColor Green
Write-Host "Look for 'ApiGatewayRootUrl' in the SAM Outputs above. That is your live API endpoint!" -ForegroundColor Yellow
