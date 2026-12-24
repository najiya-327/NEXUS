# NEXUS – Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a full-stack supply chain management platform designed to manage shipments, monitor inventory, identify potential delivery delays, and provide operational insights through a web application.

The project combines application development with DevOps practices such as Docker containerization, infrastructure as code, monitoring, automated testing, and CI/CD.

## Project Overview

NEXUS provides a centralized platform for shipment tracking and inventory management. It helps users monitor delivery progress, identify shipments at risk of delay, manage warehouse inventory, and receive alerts for important operational events.

The project also demonstrates how a full-stack application can be developed, tested, containerized, monitored, and prepared for cloud deployment.

## Key Features

### 1. Shipment Management
- Register and manage shipments.
- Track shipments using unique tracking numbers.
- Update shipment status.
- Update current shipment locations.
- View shipment details.

### 2. Delivery Delay Prediction
- Evaluate shipments using expected delivery dates and current status.
- Classify shipments into five categories:
  - On Track
  - At Risk
  - Due Today
  - Overdue
  - Delivered
- Display delivery prediction summaries.

**Note:** The current implementation uses rule-based classification, not a machine-learning model.

### 3. Inventory Management
- Register inventory items.
- Manage warehouse stock quantities.
- Set low-stock thresholds.
- Identify items that require replenishment.

### 4. Automated Notifications
- Generate notifications for delayed shipments.
- Generate low-stock alerts.
- Send operational notifications through the configured SMTP notification system.

SMTP delivery requires valid email configuration.

### 5. Shipment Document Management
- Upload shipment-related documents.
- Support PDF, PNG, and JPG files.
- Integrate Azure Blob Storage for document storage.
- Retrieve document information for individual shipments.

Live Azure Blob Storage functionality requires appropriate configuration and authentication.

### 6. Dashboard and Reports
- View shipment summaries.
- Monitor delayed and delivered shipments.
- View inventory statistics.
- Identify low-stock items.
- Generate operational reports.

### 7. Monitoring
- Prometheus metrics endpoint.
- Application health-check endpoint.
- Grafana monitoring service.
- Optional Azure Application Insights integration.

### 8. DevOps and Automation
- Docker-based application containerization.
- Docker Compose for managing application services.
- Terraform for Azure infrastructure configuration.
- Jenkins CI/CD pipeline.
- Automated backend testing.
- Frontend linting and production builds.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| API | REST API |
| Cloud Platform | Microsoft Azure |
| Cloud Storage | Azure Blob Storage |
| Monitoring | Prometheus, Grafana, Azure Application Insights |
| Containerization | Docker, Docker Compose |
| Infrastructure as Code | Terraform |
| CI/CD | Jenkins |
| Version Control | Git, GitHub |

## System Architecture

### Application Architecture

```text
                  USER
                    |
                    v
              REACT FRONTEND
                    |
                    v
              FASTAPI BACKEND
                    |
          +---------+---------+
          |         |         |
          v         v         v
       SQLITE   SHIPMENT   INVENTORY
       DATABASE MANAGEMENT MANAGEMENT
                    |         |
                    v         v
              DELAY RULES  LOW-STOCK
              CLASSIFICATION ALERTS
                    |
                    v
               NOTIFICATIONS

          AZURE BLOB STORAGE
          SHIPMENT DOCUMENTS
```

### DevOps Architecture

```text
                 GITHUB
                    |
                    v
                  JENKINS
                    |
          +---------+---------+
          |         |         |
          v         v         v
       BACKEND  TERRAFORM   DOCKER
        TESTS  VALIDATION  VERIFICATION
          |         |         |
          +---------+---------+
                    |
                    v
               DOCKER BUILDS
                    |
          +---------+---------+
          |                   |
          v                   v
     BACKEND IMAGE       FRONTEND IMAGE
                    |
                    v
             AZURE DEPLOYMENT
                NEXT PHASE
```

## Project Structure

```text
NEXUS/
│
├── backend/
│   ├── tests/
│   │   └── test_api.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── notifications.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── nginx.conf
│   ├── vite.config.js
│   └── Dockerfile
│
├── infrastructure/
│   └── terraform/
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       └── .terraform.lock.hcl
│
├── monitoring/
│   └── prometheus.yml
│
├── docker-compose.yml
├── Jenkinsfile
├── .gitignore
└── README.md
```

## Running NEXUS Locally

### Prerequisites

Install the following tools:

- Git
- Python
- Node.js and npm
- Docker Desktop
- Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/najiya-327/NEXUS.git
```

### 2. Navigate to the Project

```bash
cd NEXUS
```

### 3. Configure Environment Variables

The application supports database configuration through `DATABASE_URL`.

Optional integrations can use environment variables for:

- SMTP email notifications.
- Azure Blob Storage.
- Azure Application Insights.

Azure Blob Storage authentication uses Azure Identity's `DefaultAzureCredential`.

Keep credentials and sensitive configuration outside the Git repository.

### 4. Start the Application

Build and start all services:

```bash
docker compose up -d --build
```

### 5. Access the Services

| Service | Local URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

### 6. Stop the Application

```bash
docker compose down
```

## Backend Testing

NEXUS includes automated backend API tests.

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Run the tests:

```bash
python -m pytest
```

The current backend test suite contains 10 automated tests.

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/` | GET | Application welcome message |
| `/health` | GET | Application health check |
| `/shipments` | POST | Create shipment |
| `/shipments` | GET | Retrieve shipments |
| `/shipments/{tracking_number}` | GET | Retrieve shipment details |
| `/shipments/{tracking_number}/status` | PUT | Update shipment status |
| `/shipments/{tracking_number}/location` | PUT | Update shipment location |
| `/delay-predictions` | GET | Retrieve delivery predictions |
| `/shipments/{tracking_number}/documents` | POST | Upload shipment document |
| `/shipments/{tracking_number}/documents` | GET | List shipment documents |
| `/inventory` | POST | Create inventory item |
| `/inventory` | GET | Retrieve inventory |
| `/inventory/low-stock` | GET | Retrieve low-stock items |
| `/inventory/{inventory_id}/quantity` | PUT | Update inventory quantity |
| `/dashboard` | GET | Retrieve dashboard information |
| `/reports` | GET | Generate operational reports |
| `/metrics` | GET | Prometheus application metrics |

## CI/CD Pipeline

NEXUS uses Jenkins to automate source code validation, testing, and Docker image builds.

### Pipeline Stages

1. GitHub source code checkout.
2. Backend automated testing.
3. Terraform formatting validation.
4. Terraform configuration validation.
5. Docker availability verification.
6. Azure CLI verification.
7. Azure authentication using Jenkins credentials.
8. Backend Docker image build.
9. Frontend Docker image build.

The Jenkinsfile also contains Azure image publishing and deployment stages. Successful execution of these cloud deployment stages is still pending verification.

## Infrastructure as Code

Terraform is used to define Azure infrastructure configuration.

The Terraform files are maintained separately under:

```text
infrastructure/terraform/
```

The configuration includes resources for:

- Azure Resource Group.
- Azure Container Registry.
- Log Analytics Workspace.
- Azure Container Apps Environment.

Terraform formatting and configuration validation have been completed successfully.

## Monitoring

NEXUS includes the following monitoring components:

- **Prometheus:** Collects application metrics through the `/metrics` endpoint.
- **Grafana:** Provides a monitoring dashboard environment.
- **Azure Application Insights:** Supports application telemetry when configured.

## Security Practices

- Keep passwords, API keys, and credentials out of source code.
- Use Jenkins credentials for pipeline authentication.
- Avoid committing sensitive environment files.
- Use Azure Identity for supported Azure authentication.
- Validate uploaded document filenames and extensions.
- Use infrastructure as code to maintain consistent cloud configuration.

## Future Improvements

- Complete automated image publishing to Azure Container Registry.
- Deploy the frontend and backend using Azure Container Apps.
- Enhance monitoring dashboards.
- Improve delivery prediction functionality.
- Extend application security and error handling.
- Improve automated deployment and verification.

## Project Status

NEXUS currently includes:

- Full-stack frontend and backend application.
- Shipment and inventory management.
- Rule-based delivery delay prediction.
- Operational notification implementation.
- Azure Blob Storage integration.
- Dashboard and reporting APIs.
- Prometheus metrics integration.
- Docker and Docker Compose configuration.
- Terraform infrastructure configuration.
- Jenkins CI/CD pipeline with successful local build and validation stages.

The next major objective is completing and verifying automated Azure image publishing and application deployment.

## Author

**Najiya A P**

GitHub: https://github.com/najiya-327

**Project:** NEXUS – Intelligent Supply Chain Visibility and Operations Platform