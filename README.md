# 🚀 ApexTech | Next-Gen AWS Serverless E-Commerce Platform

![AWS Serverless](https://img.shields.io/badge/AWS-Serverless-FF9900?style=for-the-badge&logo=amazon-aws&logoColor=white)
![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![DynamoDB](https://img.shields.io/badge/Amazon%20DynamoDB-NoSQL-4053D6?style=for-the-badge&logo=amazon-dynamodb&logoColor=white)
![Amazon Cognito](https://img.shields.io/badge/Amazon%20Cognito-JWT%20Auth-DD344C?style=for-the-badge&logo=amazon-aws&logoColor=white)
![Amazon SES](https://img.shields.io/badge/Amazon%20SES-Email%20Receipts-CC2264?style=for-the-badge&logo=amazon-aws&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Frontend-HTML5%20%2F%20CSS3%20%2F%20Vanilla%20JS-6366F1?style=for-the-badge)

Welcome to **ApexTech**, a production-grade, full-stack e-commerce web application engineered from scratch using **AWS Serverless Architecture**. Designed with clean coding principles, seamless offline simulation capabilities, and zero-trust security hardening, this platform delivers blazing-fast performance with minimal operational overhead.

---

## 🏛️ System Architecture

The application is architected around decoupled microservices communicating via secure REST APIs, ensuring infinite horizontal scalability and zero idle server costs.

```mermaid
graph TD
    subgraph Client [Frontend Layer]
        SPA[Static SPA: HTML / CSS / Vanilla JS]
    end

    subgraph CDN [Content Delivery]
        CF[Amazon CloudFront] --> S3[Amazon S3 Static Bucket]
    end

    subgraph Auth [Identity & Access]
        Cognito[Amazon Cognito User Pool]
    end

    subgraph API [API Gateway Layer]
        APIGW[Amazon API Gateway REST API]
        Authorizer[Cognito JWT Authorizer]
        APIGW --- Authorizer
    end

    subgraph Compute [AWS Lambda Microservices - Python 3.11]
        L_Prod[GetProducts / GetProduct / CRUD]
        L_Cart[AddToCart / GetCart / DeleteCart]
        L_Order[PlaceOrder / GetOrders]
    end

    subgraph Storage [Amazon DynamoDB NoSQL Tables]
        D_Prod[(ProductsTable)]
        D_Cart[(CartTable + UserIndex GSI)]
        D_Order[(OrdersTable + UserIndex GSI)]
        D_User[(UsersTable)]
    end

    subgraph Messaging [Notification & Alerting Pipeline]
        SES[Amazon SES Email Service]
        CW[CloudWatch Metric Alarms] --> SNS[Amazon SNS Alerting Topic]
    end

    SPA -->|1. Static Assets| CF
    SPA -->|2. Authenticate| Cognito
    SPA -->|3. REST API Requests + Bearer JWT| APIGW
    APIGW -->|Verify Token| Authorizer
    APIGW -->|Route Request| L_Prod & L_Cart & L_Order
    L_Prod <-->|Read / Write Catalog| D_Prod
    L_Cart <-->|Manage Carts| D_Cart & D_Prod
    L_Order <-->|Atomic Stock Decrement & Record| D_Prod & D_Cart & D_Order
    L_Order -->|4. Dispatch Confirmation Receipt| SES
    L_Prod & L_Cart & L_Order -->|5. Structured JSON Telemetry| CW
```

---

## 📁 Project Structure

```text
e-commerce/
├── backend/
│   └── lambda/                # Python 3.11 Microservice Handlers
│       ├── utils.py           # Structured CloudWatch logging & JSON response builder
│       ├── get_products.py    # Catalog retrieval with keyword & category filtering
│       ├── get_product.py     # Single item lookup
│       ├── add_product.py     # Admin catalog creation (Cognito Protected)
│       ├── update_product.py  # Admin catalog update (Cognito Protected)
│       ├── delete_product.py  # Admin catalog item removal (Cognito Protected)
│       ├── add_to_cart.py     # Cart item insertion with real-time stock validation
│       ├── get_cart.py        # Query user cart items via DynamoDB GSI
│       ├── delete_cart.py     # Remove item from cart
│       ├── place_order.py     # Atomic stock decrement, order record & SES email trigger
│       └── get_orders.py      # Order history query via DynamoDB GSI
├── frontend/                  # Responsive Single Page Application (SPA)
│   ├── css/styles.css         # Dark-mode design system with glassmorphism & CSS tokens
│   ├── js/app.js              # State manager, API client, local simulation engine & cart sync
│   ├── images/logo.png        # AI-generated glowing 3D brand logo icon
│   ├── index.html             # Homepage with Hero banner & featured items
│   ├── products.html          # Catalog page with instant category tabs & search
│   ├── product-details.html   # Dedicated product page with live inventory badge
│   ├── cart.html              # Interactive shopping cart with quantity modifiers
│   ├── checkout.html          # Dual-payment (Card + UPI VPA Verifier) checkout
│   ├── login.html             # Dual-mode authentication (Cognito + Mock Offline)
│   ├── register.html          # Account creation page
│   └── admin.html             # Role-protected inventory & order dashboard
└── infrastructure/            # Infrastructure as Code (IaC) & Deployment Scripts
    ├── template.yaml          # AWS SAM CloudFormation stack definition
    ├── deploy-api.ps1         # Automated PowerShell deployment script for backend
    ├── deploy-api.sh          # Bash deployment script for backend
    ├── deploy-frontend.ps1    # Automated PowerShell script to upload static assets to S3
    └── create-tables.ps1      # Local DynamoDB creation script for development
```

---

## 🛠️ Local Development & Testing Guide

This application features **Dual-Mode Compatibility**: you can run and test the entire platform on your machine locally **without needing an active AWS internet connection or cloud credentials**!

### 1. Launch the Static Frontend Server
Open a terminal in the project root directory and start Python's built-in HTTP server from the `frontend` folder:
```powershell
cd frontend
python -m http.server 8000
```
Open your web browser and navigate to: **http://localhost:8000/index.html**

### 2. Testing in Offline Simulation Mode
When the AWS Cloud endpoint configurations in `app.js` are left empty (`""`), the application seamlessly activates **Local Mock Offline Mode**:
* **Catalog & Cart:** Uses browser `localStorage` to persist shopping carts, inventory modifications, and custom orders.
* **Mock Authentication:** Sign in using demo accounts without hitting AWS servers!
  * **Customer Account:** Email: `customer@example.com` | Password: `password123`
  * **Admin Account:** Email: `admin@example.com` | Password: `admin123`
* **Security Badges:** Watch the real-time security badges across pages confirm whether you are operating in `🛡️ Cognito Mock Auth` or `🛡️ AWS Cognito JWT Active` mode.

---

## ☁️ AWS Cloud Deployment Guide (AWS SAM)

When you are ready to launch your application to live AWS infrastructure, follow these simple steps using the **AWS Serverless Application Model (SAM)**.

### Prerequisites
1. Installed **AWS CLI** and configured with administrative credentials (`aws configure`).
2. Installed **AWS SAM CLI** and **Python 3.11**.

### Step 1: Deploy Backend Infrastructure
Run the automated deployment script from the `infrastructure/` directory:
```powershell
cd infrastructure
.\deploy-api.ps1
```
*(For Linux/macOS, run `chmod +x deploy-api.sh && ./deploy-api.sh`)*

During the initial guided deployment, SAM will provision:
* 4 DynamoDB Tables (`Products`, `Users`, `Cart`, `Orders`) with Global Secondary Indexes.
* Amazon Cognito User Pool & Client.
* 10 Python 3.11 Lambda Microservices with least-privilege IAM policies.
* 1 API Gateway REST API with centralized Cognito JWT Authorizers.
* Amazon CloudWatch Metric Alarms & Amazon SNS Alerting Topic.

### Step 2: Connect Frontend to Cloud Backend
After SAM deployment completes, copy the output values printed in your terminal and paste them into the top configuration header of `frontend/js/app.js`:
```javascript
const API_BASE_URL = "https://xxxxxx.execute-api.us-east-1.amazonaws.com/Prod";
const COGNITO_USER_POOL_ID = "us-east-1_a1b2c3d4";
const COGNITO_CLIENT_ID = "5xyza1b2c3d4e5f6g7h8i9j0k1";
const COGNITO_REGION = "us-east-1";
```
Your frontend will automatically transition from local simulation to live cloud compute!

### Step 3: Deploy Frontend to Amazon S3
Upload your static site assets to an Amazon S3 hosting bucket:
```powershell
.\deploy-frontend.ps1 -BucketName <your-s3-frontend-bucket-name>
```

### Step 4: Verify Amazon SES Sender Identity
To enable automated order confirmation emails from `PlaceOrderFunction`, verify your sending email address in the **AWS SES Console** and update `SES_FROM_EMAIL` in `infrastructure/template.yaml`.

---

## 🔌 REST API Endpoints Table

All endpoints are hosted under your deployed API Gateway root URL. Protected endpoints require an `Authorization: Bearer <jwt-token>` header issued by Amazon Cognito.

| HTTP Method | Endpoint Path | Description | Authentication | IAM Permissions Required |
| :--- | :--- | :--- | :---: | :--- |
| **GET** | `/products` | Retrieve full product catalog (supports `?category=` and `?search=`) | Public | `DynamoDBReadPolicy` (`ProductsTable`) |
| **GET** | `/product/{id}` | Retrieve specific product details and live stock count | Public | `DynamoDBReadPolicy` (`ProductsTable`) |
| **POST** | `/product` | Add a new product to the inventory catalog | 🔒 Cognito Protected | `DynamoDBWritePolicy` (`ProductsTable`) |
| **PUT** | `/product/{id}` | Update product price, stock levels, or description | 🔒 Cognito Protected | `DynamoDBWritePolicy` (`ProductsTable`) |
| **DELETE** | `/product/{id}` | Remove a product from the catalog | 🔒 Cognito Protected | `DynamoDBWritePolicy` (`ProductsTable`) |
| **POST** | `/cart` | Add item to user shopping cart or increment quantity | Public / Token | `DynamoDBWritePolicy` (`CartTable`), `ReadPolicy` (`ProductsTable`) |
| **GET** | `/cart` | Retrieve user cart items via DynamoDB `UserIndex` GSI (`?userId=`) | Public / Token | `DynamoDBReadPolicy` (`CartTable`) |
| **DELETE** | `/cart/{id}` | Remove a specific item from shopping cart | Public / Token | `DynamoDBWritePolicy` (`CartTable`) |
| **POST** | `/order` | Atomic stock decrement, order creation, cart clearing & SES email trigger | 🔒 Cognito Protected | `WritePolicy` (`Orders`, `Cart`, `Products`), `ses:SendEmail` |
| **GET** | `/orders` | Retrieve order history for customer or admin dashboard (`?userId=`) | Public / Token | `DynamoDBReadPolicy` (`OrdersTable`) |
| **GET** | `/order/{id}` | Retrieve specific order tracking receipt details | Public / Token | `DynamoDBReadPolicy` (`OrdersTable`) |

---

## 💰 AWS Serverless Cost Estimation Analysis

One of the greatest advantages of building on AWS Serverless is the **pay-for-what-you-use** pricing model with generous free tiers, eliminating idle server compute costs entirely.

### 1. Low-to-Medium Traffic (AWS Free Tier)
For a startup or development store handling thousands of visitors per month, the operational cost is effectively **$0.00 / month**!

| AWS Service | Monthly Usage Allowance | AWS Free Tier Limit | Estimated Cost |
| :--- | :--- | :--- | :---: |
| **AWS Lambda** | 100,000 requests (~150s total compute) | 1,000,000 free requests & 400,000 GB-seconds / mo | **$0.00** |
| **Amazon DynamoDB** | 10,000 read/write operations + 1 GB data | 25 GB storage & 200 million requests / mo forever | **$0.00** |
| **Amazon API Gateway** | 100,000 REST API calls | 1,000,000 free API calls / mo (first 12 months) | **$0.00** |
| **Amazon Cognito** | 500 active monthly users (MAUs) | 50,000 free MAUs / mo forever | **$0.00** |
| **Amazon SES** | 500 automated order confirmation emails | 62,000 free email messages / mo (from EC2/Lambda) | **$0.00** |
| **Amazon S3 / CloudFront**| 5 GB bandwidth + 1,000 page views | 1 TB data transfer out & 10 million HTTP requests / mo | **$0.00** |
| **Total Estimated Monthly Cost** | | | **$0.00** |

---

### 2. At Scale (100,000 Active Monthly Users / 10 Million Requests)
As your e-commerce platform scales to enterprise traffic volumes (10,000 orders per day and 10 million page interactions per month), serverless continues to deliver massive cost efficiency compared to maintaining load-balanced EC2 virtual machines or Kubernetes clusters.

| AWS Service | Scaled Monthly Volume | Unit Pricing | Estimated Scaled Cost |
| :--- | :--- | :--- | :---: |
| **AWS Lambda** | 10,000,000 invocations (128MB RAM, 100ms avg) | $0.20 per 1M requests + $0.00001667 per GB-s | **~$2.20** |
| **Amazon DynamoDB** | 15,000,000 reads + 5,000,000 writes (On-Demand) | $0.25 per 1M reads + $1.25 per 1M writes | **~$10.00** |
| **Amazon API Gateway** | 10,000,000 REST API requests | $3.50 per 1M requests | **~$35.00** |
| **Amazon Cognito** | 100,000 Monthly Active Users | First 50k Free, then $0.0055 per MAU | **~$275.00** |
| **Amazon SES** | 100,000 order receipt emails | First 62k Free, then $0.10 per 1,000 emails | **~$3.80** |
| **Amazon CloudFront** | 500 GB bandwidth (CDN caching active) | ~$0.085 per GB data out | **~$42.50** |
| **Total Scaled Infrastructure Cost** | | *(Excluding Cognito Auth Scaling)* | **~$93.50 / month** |

> 💡 **Architectural Takeaway:** Serving 10 million serverless API transactions costs less than $100/month in core compute and database infrastructure—a fraction of the cost of running dedicated 24/7 database and web servers!

---

## 🏁 License & Acknowledgments
Engineered with ❤️ by **Antigravity & the ApexTech Cloud Team**. Built according to AWS Serverless Well-Architected Framework best practices.
