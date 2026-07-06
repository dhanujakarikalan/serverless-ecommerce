"""
Lambda Function: add_product.py
Route: POST /product
Responsibility: Create a new product in the catalog. (Admin endpoint)
"""
import uuid
import decimal
from utils import get_table, build_response, parse_body

products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        body = parse_body(event)
        
        # Validate required attributes
        required_fields = ['Name', 'Category', 'Price', 'Stock']
        for field in required_fields:
            if field not in body:
                return build_response(400, {"error": f"Missing required field: '{field}'"})

        # Why convert floats to decimal.Decimal?
        # Standard Python floats suffer from binary representation rounding errors (e.g., 19.99 becomes 19.989999999999998).
        # AWS DynamoDB strictly refuses Python 'float' types to protect against financial calculation discrepancies.
        # Converting via string representation ensures exact precision!
        price = decimal.Decimal(str(body['Price']))
        stock = int(body['Stock'])
        rating = decimal.Decimal(str(body.get('Rating', '5.0')))

        # Generate a unique Product ID using UUIDv4
        product_id = body.get('ProductID') or f"prod-{str(uuid.uuid4())[:8]}"

        item = {
            'ProductID': product_id,
            'Name': body['Name'],
            'Category': body['Category'],
            'Description': body.get('Description', ''),
            'Price': price,
            'Stock': stock,
            'ImageURL': body.get('ImageURL', 'images/default-gadget.png'),
            'Rating': rating,
            'Specs': body.get('Specs', {})
        }

        # table.put_item() inserts a new record or replaces an existing record with the same primary key
        products_table.put_item(Item=item)

        print(f"Successfully created product {product_id}")
        return build_response(201, {
            "message": "Product created successfully",
            "product": item
        })

    except Exception as e:
        print(f"Error creating product: {str(e)}")
        return build_response(500, {"error": "Could not create product", "details": str(e)})
