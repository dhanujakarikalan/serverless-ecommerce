import json
import decimal
import os
import time
import boto3

# Initialize DynamoDB Resource once per container lifecycle
dynamodb = boto3.resource('dynamodb')

# Helper class to convert DynamoDB Decimal types to standard JSON float/int
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, decimal.Decimal):
            # Convert to int if integer value, otherwise float
            return int(obj) if obj % 1 == 0 else float(obj)
        return super(DecimalEncoder, self).default(obj)

def log_event(level, message, metadata=None):
    """
    Outputs structured JSON logs to Amazon CloudWatch for automated auditing and Insights querying.
    """
    log_entry = {
        "timestamp": time.strftime('%Y-%m-%d %H:%M:%S UTC', time.gmtime()),
        "level": level.upper(),
        "message": message,
        "metadata": metadata or {}
    }
    print(json.dumps(log_entry, cls=DecimalEncoder))

def get_table(env_var_name, default_table_name):
    """
    Retrieves the DynamoDB table instance using environment variable or default name.
    """
    table_name = os.environ.get(env_var_name, default_table_name)
    return dynamodb.Table(table_name)

def build_response(status_code, body):
    """
    Builds a standardized API Gateway REST response dictionary with required CORS headers
    and logs structured execution telemetry to Amazon CloudWatch.
    """
    if status_code >= 500:
        log_event("ERROR", f"API Server Error ({status_code})", body)
    elif status_code >= 400:
        log_event("WARN", f"API Client Error ({status_code})", body)
    else:
        log_event("INFO", f"API Success ({status_code})", {"response_keys": list(body.keys()) if isinstance(body, dict) else []})

    return {
        "statusCode": status_code,
        "headers": {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token",
            "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
            "Content-Type": "application/json"
        },
        "body": json.dumps(body, cls=DecimalEncoder)
    }

def parse_body(event):
    """
    Parses stringified JSON body from API Gateway event.
    """
    try:
        if event.get("body"):
            if isinstance(event["body"], str):
                return json.loads(event["body"])
            return event["body"]
        return {}
    except Exception as e:
        log_event("ERROR", "Failed to parse request body JSON", {"error": str(e)})
        return {}
