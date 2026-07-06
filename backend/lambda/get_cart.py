"""
Lambda Function: get_cart.py
Route: GET /cart?userId={userId}
Responsibility: Fetch all cart items for a specific user using the UserIndex Global Secondary Index (GSI).
"""
from utils import get_table, build_response
from boto3.dynamodb.conditions import Key

cart_table = get_table('CART_TABLE', 'serverless-ecommerce-cart')

def lambda_handler(event, context):
    try:
        query_params = event.get('queryStringParameters') or {}
        user_id = query_params.get('userId')

        if not user_id:
            return build_response(400, {"error": "Missing required query parameter 'userId'"})

        # Why use query() on a GSI instead of scan()?
        # In a real e-commerce platform with thousands of users, scanning the entire cart table would be very slow and costly.
        # By querying the Global Secondary Index (UserIndex), DynamoDB jumps directly to items matching this UserID!
        response = cart_table.query(
            IndexName='UserIndex',
            KeyConditionExpression=Key('UserID').eq(user_id)
        )

        items = response.get('Items', [])
        
        # Calculate subtotal dynamically
        subtotal = sum((float(item['Price']) * int(item['Quantity'])) for item in items)

        return build_response(200, {
            "userId": user_id,
            "items": items,
            "item_count": len(items),
            "subtotal": round(subtotal, 2)
        })

    except Exception as e:
        print(f"Error retrieving cart: {str(e)}")
        return build_response(500, {"error": "Could not retrieve cart", "details": str(e)})
