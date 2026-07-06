"""
Lambda Function: get_product.py
Route: GET /product/{id}
Responsibility: Retrieve a single product by its ProductID from path parameters.
"""
from utils import get_table, build_response

products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        # API Gateway passes variables from the URL path (e.g. /product/prod-1) inside 'pathParameters'
        path_params = event.get('pathParameters') or {}
        product_id = path_params.get('id')

        if not product_id:
            return build_response(400, {"error": "Missing required path parameter 'id'"})

        # Why get_item()? 
        # When querying by the exact Partition Key (HASH key), get_item() provides an O(1) direct read.
        # This is much faster and cheaper than scanning or querying!
        response = products_table.get_item(
            Key={
                'ProductID': product_id
            }
        )

        item = response.get('Item')
        if not item:
            return build_response(404, {"error": f"Product with ID '{product_id}' not found."})

        return build_response(200, item)

    except Exception as e:
        print(f"Error fetching product: {str(e)}")
        return build_response(500, {"error": "Could not retrieve product", "details": str(e)})
