# ==============================================================================
# AWS DynamoDB Manual Creation Script (PowerShell for Windows)
# ==============================================================================
# This script creates the 4 core tables for the Serverless E-Commerce platform
# using the AWS Command Line Interface (CLI).
# Make sure you have configured your AWS CLI credentials (`aws configure`) first.
# ==============================================================================

Write-Host "Creating Products Table..." -ForegroundColor Cyan
aws dynamodb create-table `
    --table-name serverless-ecommerce-products `
    --attribute-definitions AttributeName=ProductID,AttributeType=S `
    --key-schema AttributeName=ProductID,KeyType=HASH `
    --billing-mode PAY_PER_REQUEST

Write-Host "Creating Users Table..." -ForegroundColor Cyan
aws dynamodb create-table `
    --table-name serverless-ecommerce-users `
    --attribute-definitions AttributeName=UserID,AttributeType=S `
    --key-schema AttributeName=UserID,KeyType=HASH `
    --billing-mode PAY_PER_REQUEST

Write-Host "Creating Cart Table with UserIndex GSI..." -ForegroundColor Cyan
aws dynamodb create-table `
    --table-name serverless-ecommerce-cart `
    --attribute-definitions AttributeName=CartID,AttributeType=S AttributeName=UserID,AttributeType=S `
    --key-schema AttributeName=CartID,KeyType=HASH `
    --global-secondary-indexes "IndexName=UserIndex,KeySchema=[{AttributeName=UserID,KeyType=HASH}],Projection={ProjectionType=ALL}" `
    --billing-mode PAY_PER_REQUEST

Write-Host "Creating Orders Table with UserOrdersIndex GSI..." -ForegroundColor Cyan
aws dynamodb create-table `
    --table-name serverless-ecommerce-orders `
    --attribute-definitions AttributeName=OrderID,AttributeType=S AttributeName=UserID,AttributeType=S `
    --key-schema AttributeName=OrderID,KeyType=HASH `
    --global-secondary-indexes "IndexName=UserOrdersIndex,KeySchema=[{AttributeName=UserID,KeyType=HASH}],Projection={ProjectionType=ALL}" `
    --billing-mode PAY_PER_REQUEST

Write-Host "`nAll 4 DynamoDB Tables creation initiated successfully!" -ForegroundColor Green
Write-Host "You can verify table status using: aws dynamodb list-tables" -ForegroundColor Yellow
