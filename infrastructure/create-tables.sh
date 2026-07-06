#!/bin/bash
# ==============================================================================
# AWS DynamoDB Manual Creation Script (Bash)
# ==============================================================================
set -e

echo "Creating Products Table..."
aws dynamodb create-table \
    --table-name serverless-ecommerce-products \
    --attribute-definitions AttributeName=ProductID,AttributeType=S \
    --key-schema AttributeName=ProductID,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST

echo "Creating Users Table..."
aws dynamodb create-table \
    --table-name serverless-ecommerce-users \
    --attribute-definitions AttributeName=UserID,AttributeType=S \
    --key-schema AttributeName=UserID,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST

echo "Creating Cart Table with UserIndex GSI..."
aws dynamodb create-table \
    --table-name serverless-ecommerce-cart \
    --attribute-definitions AttributeName=CartID,AttributeType=S AttributeName=UserID,AttributeType=S \
    --key-schema AttributeName=CartID,KeyType=HASH \
    --global-secondary-indexes "IndexName=UserIndex,KeySchema=[{AttributeName=UserID,KeyType=HASH}],Projection={ProjectionType=ALL}" \
    --billing-mode PAY_PER_REQUEST

echo "Creating Orders Table with UserOrdersIndex GSI..."
aws dynamodb create-table \
    --table-name serverless-ecommerce-orders \
    --attribute-definitions AttributeName=OrderID,AttributeType=S AttributeName=UserID,AttributeType=S \
    --key-schema AttributeName=OrderID,KeyType=HASH \
    --global-secondary-indexes "IndexName=UserOrdersIndex,KeySchema=[{AttributeName=UserID,KeyType=HASH}],Projection={ProjectionType=ALL}" \
    --billing-mode PAY_PER_REQUEST

echo ""
echo "All 4 DynamoDB Tables creation initiated successfully!"
echo "Verify status using: aws dynamodb list-tables"
