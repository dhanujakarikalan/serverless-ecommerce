"""
Lambda Function: delete_cart.py
Route: DELETE /cart/{id}
Responsibility: Remove an item from the cart table using its CartID.
"""
from utils import get_table, build_response

cart_table = get_table('CART_TABLE', 'serverless-ecommerce-cart')

def lambda_handler(event, context):
    try:
        path_params = event.get('pathParameters') or {}
        cart_id = path_params.get('id')

        if not cart_id:
            return build_response(400, {"error": "Missing required path parameter 'id'"})

        cart_table.delete_item(
            Key={
                'CartID': cart_id
            }
        )

        return build_response(200, {"message": f"Cart item '{cart_id}' removed successfully."})

    except Exception as e:
        print(f"Error deleting cart item: {str(e)}")
        return build_response(500, {"error": "Could not delete cart item", "details": str(e)})
