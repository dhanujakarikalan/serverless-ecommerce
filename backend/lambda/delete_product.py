"""
Lambda Function: delete_product.py
Route: DELETE /product/{id}
Responsibility: Delete a product from the catalog table.
"""
from utils import get_table, build_response

products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        path_params = event.get('pathParameters') or {}
        product_id = path_params.get('id')

        if not product_id:
            return build_response(400, {"error": "Missing required path parameter 'id'"})

        # Why delete_item()?
        # Direct deletion by primary key is O(1) and consumes minimal write capacity units (WCU).
        products_table.delete_item(
            Key={
                'ProductID': product_id
            }
        )

        print(f"Product {product_id} deleted successfully.")
        return build_response(200, {"message": f"Product '{product_id}' deleted successfully."})

    except Exception as e:
        print(f"Error deleting product: {str(e)}")
        return build_response(500, {"error": "Could not delete product", "details": str(e)})
