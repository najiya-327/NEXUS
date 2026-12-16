# NEXUS
## Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a web-based supply chain visibility and operations platform designed to help businesses manage shipments, monitor inventory and track daily operational activities through a centralized dashboard.

The platform provides shipment management, inventory monitoring, automated email notifications and operational reports.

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

### 4. Email Notifications
- Receive email notifications for delayed shipments.
- Receive alerts when inventory reaches its low-stock threshold.
- Notifications are configured using environment variables.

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
| Database | SQLite |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Infrastructure as Code | Terraform |
| CI/CD | Jenkins |
| Version Control | Git and GitHub |
| Cloud Platform | Microsoft Azure |

## Project Architecture

NEXUS uses a separate frontend and backend architecture.

- React provides the user interface.
- FastAPI handles application logic and API requests.
- SQLite stores shipment and inventory information.
- Docker packages the frontend and backend.
- Docker Compose manages the application containers.
- Terraform defines the Azure infrastructure.
- Jenkins automates source verification, Terraform validation and Docker image builds.

## Local Application Setup

### Requirements

- Python 3.12
- Node.js
- Docker Desktop
- Git
- Terraform
- Jenkins (for CI/CD)

### Clone the Repository

```bash
git clone https://github.com/najiya-327/NEXUS.git
cd NEXUS
```

### Build and Start the Application

```bash
docker compose up --build -d
```

### Check Running Containers

```bash
docker compose ps
```

### Stop the Application

```bash
docker compose down
```

## Application URLs

| Component | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

## CI/CD Pipeline

Jenkins is used to automate the NEXUS validation and container image build process.

### Pipeline Stages

1. Source code verification.
2. Terraform formatting.
3. Terraform initialization and validation.
4. Docker availability verification.
5. Backend Docker image build.
6. Frontend Docker image build.
7. Pipeline completion.

The Jenkins pipeline successfully completed all configured stages, including both Docker image builds.

**Future enhancement:** Automated deployment to Azure will be integrated into the pipeline.

## Infrastructure as Code

Terraform is used to define and validate the Azure infrastructure.

The current configuration includes:

- Azure Resource Group.
- Azure Container Registry.
- Azure Container Apps Environment.
- Log Analytics Workspace.

The Terraform configuration has been formatted and validated locally.

Azure resources have not yet been deployed.

## Planned Azure Deployment

NEXUS is planned for deployment on Microsoft Azure.

The intended deployment architecture includes:

- Azure Container Registry for storing application images.
- Azure Container Apps for hosting the frontend and backend.
- Azure networking and security configurations.
- Azure identity and access management.
- Azure Monitor and Log Analytics for monitoring and logging.

The final infrastructure will depend on subscription availability, service support and budget.

## Project Scope

- Shipment locations and status updates are managed by the application.
- GPS tracking is simulated rather than connected to live carrier systems.
- Real-time carrier integrations are outside the current implementation.
- Azure services will be selected based on availability and cost.

## Project Status

| Area | Status |
|---|---|
| Frontend Development | Completed |
| Backend Development | Completed |
| Shipment Management | Completed |
| Inventory Management | Completed |
| Email Notifications | Tested |
| Docker Integration | Completed |
| Database Persistence | Tested |
| GitHub Repository | Completed |
| Terraform Preparation | Validated Locally |
| Jenkins CI/CD Pipeline | Successfully Executed |
| Azure Deployment | Pending |

## Future Enhancements

- Azure cloud deployment.
- Automated Azure deployment through Jenkins.
- Enhanced monitoring and logging.
- Interactive shipment map.
- Additional reporting capabilities.

---

**Project:** NEXUS – Intelligent Supply Chain Visibility and Operations Platform

**Focus:** Cloud Engineering, Infrastructure as Code, Containerization and CI/CD Automation.