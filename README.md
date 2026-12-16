# NEXUS
## Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a web-based supply chain management platform designed to help businesses monitor shipments, manage inventory and view daily operations through a centralized dashboard.

The platform provides shipment status updates, inventory monitoring, low-stock alerts and operational reports.

## Key Features

### 1. Shipment Management
- Register new shipments.
- Track shipment details using tracking numbers.
- Update delivery statuses.
- Record shipment location updates.
- Monitor delayed and delivered shipments.

### 2. Inventory Management
- Add and manage inventory items.
- Update stock quantities.
- Configure minimum stock thresholds.
- Identify low-stock items.

### 3. Operations Dashboard
- View total shipments.
- Monitor shipments in transit.
- Track delayed and delivered shipments.
- View inventory levels and low-stock alerts.

### 4. Notifications
- Email notifications for delayed shipments.
- Email notifications when inventory reaches its low-stock threshold.

### 5. Reports
- Shipment summaries.
- Delivery status information.
- Inventory summaries.
- Low-stock information.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Database | SQLite (local development) |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Infrastructure as Code | Terraform |
| CI/CD | Jenkins |
| Version Control | Git and GitHub |
| Cloud Platform | Microsoft Azure (planned deployment) |

## Project Architecture

The application uses a separate frontend and backend architecture.

- React provides the user interface.
- FastAPI handles application logic and API requests.
- SQLite stores shipment and inventory information during local development.
- Docker packages the application components.
- Docker Compose runs the frontend and backend together.

## Local Setup

### Requirements
- Python 3.12
- Node.js
- Docker Desktop
- Terraform
- Jenkins (for CI/CD)

### Run Using Docker Compose

Clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Move into the project directory:

```bash
cd NEXUS
```

Build and start the application:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

### Application URLs

| Component | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

## Infrastructure as Code

Terraform is used to prepare and manage Azure infrastructure.

The planned Azure components include:

- Azure Resource Group
- Azure Container Registry
- Azure Container Apps Environment
- Log Analytics Workspace

Infrastructure deployment will be performed after Azure subscription access and resource availability are verified.

## CI/CD Pipeline

Jenkins is used to automate the project validation and build process.

Planned pipeline stages:

1. Source code verification.
2. Terraform formatting.
3. Terraform validation.
4. Backend Docker image build.
5. Frontend Docker image build.
6. Azure deployment (future stage).

## Cloud Deployment

The planned deployment target is Microsoft Azure.

The application will be containerized and deployed using Azure Container Apps, with images stored in Azure Container Registry.

Azure monitoring and logging will support infrastructure and application monitoring.

## Project Scope

- Shipment tracking uses application-managed status and location updates.
- Live GPS tracking and real-time carrier integrations are outside the current implementation.
- Cloud services will be selected based on subscription availability and budget.

## Project Status

**Local Development:** Completed core application features and Docker Compose testing.

**Infrastructure Preparation:** Terraform configuration created and validated locally.

**CI/CD Preparation:** Jenkins pipeline created; execution testing pending.

**Azure Deployment