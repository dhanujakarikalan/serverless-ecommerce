"""
Lambda Function: get_orders.py
Route: GET /orders or GET /order/{id}
Responsibility: Retrieve order history for a customer using GSI, or fetch a single order by ID.
"""
from utils import get_table, build_response
from boto3.dynamodb.conditions import Key

orders_table = get_table('ORDERS_TABLE', 'serverless-ecommerce-orders')

def lambda_handler(event, context):
    try:
        # Check if requesting a specific order by ID (/order/{id})
        path_params = event.get('pathParameters') or {}
        order_id = path_params.get('id')

        if order_id:
            # Direct partition key lookup
            response = orders_table.get_item(Key={'OrderID': order_id})
            item = response.get('Item')
            if not item:
                return build_response(404, {"error": f"Order '{order_id}' not found."})
            return build_response(200, item)

        # Otherwise, check if querying order list by userId (/orders?userId=...)
        query_params = event.get('queryStringParameters') or {}
        user_id = query_params.get('userId')

        if user_id:
            # Query Global Secondary Index (UserOrdersIndex)
            response = orders_table.query(
                IndexName='UserOrdersIndex',
                KeyConditionExpression=Key('UserID').eq(user_id)
            )
            items = response.get('Items', [])
            # Sort orders by date descending (newest first)
            items.sort(key=lambda x: x.get('OrderDate', ''), reverse=True)
            return build_response(200, items)

        # If no user_id or order_id specified, assume Admin query and scan all orders
        response = orders_table.scan()
        items = response.get('Items', [])
        items.sort(key=lambda x: x.get('OrderDate', ''), reverse=True)
        return build_response(200, items)

    except Exception as e:
        print(f"Error retrieving orders: {str(e)}")
        return build_response(500, {"error": "Could not retrieve orders", "details": str(e)})
