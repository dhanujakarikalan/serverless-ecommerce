"""
Lambda Function: update_product.py
Route: PUT /product/{id}
Responsibility: Update existing attributes (Price, Stock, Name, Description) of a product.
"""
import decimal
from utils import get_table, build_response, parse_body

products_table = get_table('PRODUCTS_TABLE', 'serverless-ecommerce-products')

def lambda_handler(event, context):
    try:
        path_params = event.get('pathParameters') or {}
        product_id = path_params.get('id')

        if not product_id:
            return build_response(400, {"error": "Missing required path parameter 'id'"})

        body = parse_body(event)
        if not body:
            return build_response(400, {"error": "Request body cannot be empty for update"})

        # Why use update_item() instead of put_item()?
        # put_item() completely replaces the item in DynamoDB. If you omit an attribute, it gets erased!
        # update_item() uses an UpdateExpression to selectively modify ONLY the specified attributes, leaving the rest intact.
        update_expr_parts = []
        expr_attr_values = {}
        expr_attr_names = {}

        for key, value in body.items():
            if key == 'ProductID':
                continue # Primary keys cannot be updated
            
            # Convert numbers to Decimal for DynamoDB precision
            if isinstance(value, float) or key in ['Price', 'Rating']:
                value = decimal.Decimal(str(value))
            
            # Handle reserved keywords in DynamoDB by mapping with ExpressionAttributeNames (e.g., #N for Name)
            attr_placeholder = f"#{key}"
            val_placeholder = f":{key}"
            
            update_expr_parts.append(f"{attr_placeholder} = {val_placeholder}")
            expr_attr_names[attr_placeholder] = key
            expr_attr_values[val_placeholder] = value

        if not update_expr_parts:
            return build_response(400, {"error": "No valid fields provided for update"})

        update_expression = "SET " + ", ".join(update_expr_parts)

        response = products_table.update_item(
            Key={'ProductID': product_id},
            UpdateExpression=update_expression,
            ExpressionAttributeNames=expr_attr_names,
            ExpressionAttributeValues=expr_attr_values,
            ReturnValues="ALL_NEW" # Returns the entire modified item
        )

        return build_response(200, {
            "message": "Product updated successfully",
            "updated_product": response.get('Attributes')
        })

    except Exception as e:
        print(f"Error updating product: {str(e)}")
        return build_response(500, {"error": "Could not update product", "details": str(e)})
