# ==============================================================================
# AWS Static Frontend Deployment Script (PowerShell for Windows)
# ==============================================================================
# This script deploys your static frontend (HTML, CSS, JS, images) to an Amazon S3 bucket.
#
# Prerequisite: Make sure you have installed AWS CLI and run `aws configure`.
# ==============================================================================

param (
    [Parameter(Mandatory=$true, HelpMessage="Enter your target Amazon S3 Bucket Name (e.g., my-ecommerce-frontend-bucket)")]
    [string]$BucketName
)

Write-Host "Step 1: Syncing static frontend assets to Amazon S3 bucket '$BucketName'..." -ForegroundColor Cyan
aws s3 sync ../frontend s3://$BucketName/ --delete --exclude ".DS_Store"

if ($LASTEXITCODE -ne 0) {
    Write-Host "S3 Sync failed! Please verify your AWS CLI credentials and S3 bucket permissions." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "`nFrontend deployment process finished!" -ForegroundColor Green
Write-Host "Your static site is now live on Amazon S3 / CloudFront!" -ForegroundColor Yellow
