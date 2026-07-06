"""
Lambda Function: add_to_cart.py
Route: POST /cart
Responsibility: Add a product to a user's shopping cart or increment quantity if it already exists.
"""
import uuid
import decimal
from utils import get_table, build_response, parse_body
from boto3.dynamodb.conditions import Key

cart_table = get_table('CART_TABLE', 'serverless-ecommerce-cart')
products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        body = parse_body(event)
        user_id = body.get('UserID')
        product_id = body.get('ProductID')
        quantity = int(body.get('Quantity', 1))

        if not user_id or not product_id:
            return build_response(400, {"error": "Both 'UserID' and 'ProductID' are required"})

        # Step 1: Verify product exists and get current price & details
        prod_response = products_table.get_item(Key={'ProductID': product_id})
        product = prod_response.get('Item')
        if not product:
            return build_response(404, {"error": f"Product '{product_id}' not found"})

        # Step 2: Check if this user already has this product in their cart using the Global Secondary Index (UserIndex)
        gsi_response = cart_table.query(
            IndexName='UserIndex',
            KeyConditionExpression=Key('UserID').eq(user_id)
        )
        existing_items = gsi_response.get('Items', [])
        matching_item = next((item for item in existing_items if item.get('ProductID') == product_id), None)

        if matching_item:
            # Update existing cart item quantity
            cart_id = matching_item['CartID']
            new_quantity = matching_item['Quantity'] + quantity
            
            cart_table.update_item(
                Key={'CartID': cart_id},
                UpdateExpression="SET Quantity = :val",
                ExpressionAttributeValues={':val': new_quantity}
            )
            return build_response(200, {"message": "Cart item quantity updated", "CartID": cart_id, "Quantity": new_quantity})
        else:
            # Create new cart item
            cart_id = f"cart-{str(uuid.uuid4())[:8]}"
            item = {
                'CartID': cart_id,
                'UserID': user_id,
                'ProductID': product_id,
                'Name': product['Name'],
                'Price': product['Price'],
                'ImageURL': product.get('ImageURL', ''),
                'Category': product.get('Category', ''),
                'Quantity': quantity
            }
            cart_table.put_item(Item=item)
            return build_response(201, {"message": "Item added to cart", "item": item})

    except Exception as e:
        print(f"Error adding to cart: {str(e)}")
        return build_response(500, {"error": "Could not add item to cart", "details": str(e)})
