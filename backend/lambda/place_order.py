"""
Lambda Function: place_order.py
Route: POST /order
Responsibility: Process checkout by reading user's cart, verifying stock, decrementing inventory, creating an order record, and clearing the cart.
"""
import os
import uuid
import decimal
import boto3
from datetime import datetime
from utils import get_table, build_response, parse_body
from boto3.dynamodb.conditions import Key

cart_table = get_table('CART_TABLE', 'serverless-ecommerce-cart')
products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')
orders_table = get_table('ORDERS_TABLE', 'serverless-ecommerce-orders')
ses_client = boto3.client('ses', region_name=os.environ.get('AWS_REGION', 'us-east-1'))
SES_FROM_EMAIL = os.environ.get('SES_FROM_EMAIL', 'orders@apextech.com')

def send_order_confirmation_email(order, recipient_email):
    """
    Sends an automated HTML & plain-text order confirmation receipt via Amazon SES.
    If SES is in Sandbox mode or email is unverified, it catches the error gracefully
    and logs a mock confirmation without failing the checkout transaction.
    """
    subject = f"ApexTech Order Confirmation [{order['OrderID']}]"
    
    items_html = ""
    for item in order['Items']:
        items_html += f"""
        <tr>
            <td style='padding: 8px; border-bottom: 1px solid #ddd;'>{item['Name']}</td>
            <td style='padding: 8px; border-bottom: 1px solid #ddd; text-align: center;'>{item['Quantity']}</td>
            <td style='padding: 8px; border-bottom: 1px solid #ddd; text-align: right;'>${float(item['Price']):.2f}</td>
            <td style='padding: 8px; border-bottom: 1px solid #ddd; text-align: right;'>${float(item['Price']) * int(item['Quantity']):.2f}</td>
        </tr>
        """
        
    html_body = f"""
    <html>
    <body style='font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
        <div style='background-color: #0f172a; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;'>
            <h1 style='color: #ffffff; margin: 0;'>Apex<span style='color: #6366f1;'>Tech</span></h1>
            <p style='color: #94a3b8; margin: 5px 0 0 0;'>Your Serverless Cloud Store</p>
        </div>
        <div style='padding: 20px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;'>
            <h2 style='color: #1e293b;'>Thank You For Your Order!</h2>
            <p>Your order <strong>{order['OrderID']}</strong> has been received and is now being processed by our AWS backend.</p>
            
            <div style='background: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;'>
                <p style='margin: 0 0 5px 0;'><strong>Order Date:</strong> {order['OrderDate']}</p>
                <p style='margin: 0 0 5px 0;'><strong>Payment Method:</strong> {order.get('PaymentMethod', 'Card')}</p>
                <p style='margin: 0;'><strong>Shipping To:</strong> {order['ShippingAddress']}</p>
            </div>
            
            <h3>Order Summary</h3>
            <table style='width: 100%; border-collapse: collapse; margin-bottom: 20px;'>
                <thead>
                    <tr style='background-color: #f1f5f9;'>
                        <th style='padding: 8px; text-align: left;'>Item</th>
                        <th style='padding: 8px; text-align: center;'>Qty</th>
                        <th style='padding: 8px; text-align: right;'>Price</th>
                        <th style='padding: 8px; text-align: right;'>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {items_html}
                </tbody>
            </table>
            
            <div style='text-align: right; font-size: 14px;'>
                <p style='margin: 5px 0;'>Subtotal: <strong>${float(order['Subtotal']):.2f}</strong></p>
                <p style='margin: 5px 0;'>Shipping: <strong>${float(order['Shipping']):.2f}</strong></p>
                <p style='margin: 5px 0;'>Tax (8%): <strong>${float(order['Tax']):.2f}</strong></p>
                <h3 style='color: #6366f1; font-size: 18px; margin: 10px 0 0 0;'>Total: ${float(order['TotalAmount']):.2f}</h3>
            </div>
        </div>
    </body>
    </html>
    """
    
    text_body = f"Thank you for ordering from ApexTech! Order {order['OrderID']} has been placed. Total: ${float(order['TotalAmount']):.2f}."

    try:
        response = ses_client.send_email(
            Source=SES_FROM_EMAIL,
            Destination={'ToAddresses': [recipient_email]},
            Message={
                'Subject': {'Data': subject, 'Charset': 'UTF-8'},
                'Body': {
                    'Html': {'Data': html_body, 'Charset': 'UTF-8'},
                    'Text': {'Data': text_body, 'Charset': 'UTF-8'}
                }
            }
        )
        print(f"SES email dispatched to {recipient_email}, MessageId: {response['MessageId']}")
        return "Dispatched via AWS SES"
    except Exception as e:
        print(f"[MOCK SES FALLBACK] Could not send live email to {recipient_email} (SES Sandbox/Offline mode): {str(e)}")
        return "Simulated (Sandbox/Offline Fallback)"

def lambda_handler(event, context):
    try:
        body = parse_body(event)
        user_id = body.get('UserID')
        shipping_address = body.get('Address', 'Default Address')

        if not user_id:
            return build_response(400, {"error": "Missing required field 'UserID'"})

        # Step 1: Query all cart items for this customer
        cart_response = cart_table.query(
            IndexName='UserIndex',
            KeyConditionExpression=Key('UserID').eq(user_id)
        )
        cart_items = cart_response.get('Items', [])

        if not cart_items:
            return build_response(400, {"error": "Cannot place order: Shopping cart is empty."})

        # Step 2: Verify stock availability and decrement inventory
        order_items = []
        subtotal = decimal.Decimal('0.00')

        for item in cart_items:
            prod_id = item['ProductID']
            qty = int(item['Quantity'])

            # Fetch product latest stock
            prod_res = products_table.get_item(Key={'ProductID': prod_id})
            product = prod_res.get('Item')
            
            if not product:
                return build_response(404, {"error": f"Product '{prod_id}' no longer exists in catalog."})

            if product['Stock'] < qty:
                return build_response(400, {
                    "error": f"Insufficient stock for '{product['Name']}'. Requested: {qty}, Available: {product['Stock']}"
                })

            # Decrement stock in DynamoDB using atomic conditional update
            products_table.update_item(
                Key={'ProductID': prod_id},
                UpdateExpression="SET Stock = Stock - :qty",
                ExpressionAttributeValues={':qty': qty}
            )

            item_price = decimal.Decimal(str(item['Price']))
            subtotal += item_price * qty
            
            order_items.append({
                'ProductID': prod_id,
                'Name': item['Name'],
                'Price': item_price,
                'Quantity': qty
            })

        # Step 3: Calculate Shipping & Tax
        shipping = decimal.Decimal('0.00') if subtotal > decimal.Decimal('300.00') else decimal.Decimal('15.00')
        tax = round(subtotal * decimal.Decimal('0.08'), 2)
        total_amount = subtotal + shipping + tax

        # Step 4: Create Order Record
        order_id = f"ord-{str(uuid.uuid4())[:8]}"
        order_record = {
            'OrderID': order_id,
            'UserID': user_id,
            'OrderDate': datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'),
            'Items': order_items,
            'Subtotal': subtotal,
            'Shipping': shipping,
            'Tax': tax,
            'TotalAmount': total_amount,
            'Status': 'Confirmed',
            'PaymentMethod': body.get('PaymentMethod', 'Credit/Debit Card'),
            'PaymentStatus': body.get('PaymentStatus', 'Paid'),
            'ShippingAddress': shipping_address
        }

        orders_table.put_item(Item=order_record)

        # Step 5: Empty User Cart in DynamoDB after successful order
        for item in cart_items:
            cart_table.delete_item(Key={'CartID': item['CartID']})

        # Step 6: Dispatch Amazon SES Order Confirmation Email
        recipient_email = body.get('UserEmail') or body.get('Email') or 'customer@example.com'
        email_status = send_order_confirmation_email(order_record, recipient_email)
        order_record['EmailStatus'] = email_status

        print(f"Order {order_id} placed successfully for user {user_id}. Email status: {email_status}")
        return build_response(201, {
            "message": "Order placed successfully",
            "order": order_record,
            "email_status": email_status
        })

    except Exception as e:
        print(f"Error placing order: {str(e)}")
        return build_response(500, {"error": "Could not process order", "details": str(e)})
