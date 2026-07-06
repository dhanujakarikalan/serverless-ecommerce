"""
Lambda Function: get_products.py
Route: GET /products
Responsibility: Fetch all products from the DynamoDB catalog table. Supports optional category filtering.
"""
from utils import get_table, build_response

# Initialize the DynamoDB table outside the handler to take advantage of Lambda container reuse.
# This improves performance on warm starts by avoiding repeated boto3 client initializations.
products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        print("Received event:", event)
        
        # Check if the frontend passed a category filter in the query string (e.g. /products?category=Laptops)
        query_params = event.get('queryStringParameters') or {}
        category_filter = query_params.get('category')

        # In DynamoDB, table.scan() reads every item in the table. 
        # Note: For very large tables (>10,000 items), a Query on a Global Secondary Index is more cost-effective.
        # For our beginner-friendly catalog, scan() works perfectly and stays well within the free tier.
        response = products_table.scan()
        items = response.get('Items', [])

        # If a category was specified, filter the results before returning
        if category_filter and category_filter.lower() != 'all':
            items = [
                item for item in items 
                if item.get('Category', '').lower() == category_filter.lower()
            ]

        print(f"Successfully fetched {len(items)} products.")
        return build_response(200, items)

    except Exception as e:
        print(f"Error fetching products: {str(e)}")
        # Return a 500 Internal Server Error formatted with CORS headers so the browser doesn't block the error message
        return build_response(500, {"error": "Could not retrieve products from database", "details": str(e)})
