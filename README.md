# NEXUS
## Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a web-based supply chain visibility and operations platform designed to help businesses manage shipments, monitor inventory and track daily operational activities through a centralized dashboard.

The platform provides shipment management, inventory monitoring, automated email notifications, operational reports and application monitoring.

It combines application development, containerization, Infrastructure as Code, CI/CD automation and cloud technologies to demonstrate a practical cloud engineering solution.

---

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
- View inventory levels.
- Identify low-stock items.

### 4. Email Notifications
- Receive email notifications for delayed shipments.
- Receive alerts when inventory reaches its low-stock threshold.
- Configure notification settings using environment variables.

### 5. Reports
- Shipment summaries.
- Delivery status information.
- Inventory summaries.
- Low-stock information.

### 6. Application Monitoring
- Prometheus collects application performance metrics.
- FastAPI exposes a Prometheus metrics endpoint.
- Grafana visualizes application monitoring data.
- Monitor application request activity through dashboards.

---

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
| Automated Testing | Pytest |
| Version Control | Git and GitHub |
| Container Registry | Azure Container Registry |
| Application Monitoring | Prometheus |
| Monitoring Dashboard | Grafana |
| Cloud Platform | Microsoft Azure |

---

## Project Architecture

NEXUS follows a separate frontend and backend architecture.

### Application Layer
- React provides the user interface.
- FastAPI handles application logic and API requests.
- SQLite stores shipment and inventory information.

### Containerization Layer
- Docker packages the frontend and backend applications.
- Docker Compose manages application containers.
- Azure Container Registry stores the application container images.

### DevOps Layer
- GitHub manages source code.
- Jenkins automates source verification, testing and Docker image builds.
- Terraform manages infrastructure configuration.
- Automated API tests verify backend functionality.

### Monitoring Layer
- Prometheus collects application metrics.
- Grafana provides monitoring dashboards.

### Cloud Layer
- Microsoft Azure is the target cloud deployment platform.
- Azure services are planned for application hosting, storage, networking, security and monitoring.

---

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

---

## Application URLs

| Component | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |
| Prometheus Metrics | http://localhost:8000/metrics |

---

## CI/CD Pipeline

Jenkins is used to automate source code verification, application testing, infrastructure validation and Docker image builds.

### Pipeline Stages

1. Source code checkout.
2. Source code verification.
3. Backend dependency installation.
4. Automated API testing.
5. Terraform formatting.
6. Terraform initialization.
7. Terraform validation.
8. Docker availability verification.
9. Backend Docker image build.
10. Frontend Docker image build.
11. Pipeline completion.

The Jenkins pipeline has been configured and successfully executed.

Automated API testing is included to verify backend functionality during the CI/CD process.

---

## Infrastructure as Code

Terraform is used to define and validate the Azure infrastructure.

The current Terraform configuration includes:

- Azure Resource Group.
- Azure Container Registry.
- Azure Container Apps Environment.
- Log Analytics Workspace.

Terraform formatting and validation have been performed locally.

The infrastructure configuration is prepared for Azure deployment. The complete Azure infrastructure has not yet been deployed.

---

## Planned Azure Cloud Integration

NEXUS aims to integrate 10 Microsoft Azure services to demonstrate cloud infrastructure management, security, deployment and monitoring.

| No. | Azure Service | Purpose |
|---|---|---|
| 1 | Azure Container Registry | Store frontend and backend Docker images. |
| 2 | Azure Container Apps | Deploy and host application containers. |
| 3 | Azure Database for PostgreSQL | Provide managed cloud database services. |
| 4 | Azure Virtual Network | Provide network isolation and connectivity. |
| 5 | Azure Key Vault | Securely manage application secrets. |
| 6 | Azure Monitor | Monitor cloud resource performance. |
| 7 | Log Analytics Workspace | Collect and analyse application logs. |
| 8 | Application Insights | Monitor application requests and failures. |
| 9 | Azure Storage Account | Store shipment-related documents and files. |
| 10 | Microsoft Entra ID | Manage identity and access control. |

**Implementation Status:**

- Azure Container Registry has been integrated, and frontend and backend Docker images have been pushed successfully.
- The remaining Azure services are planned for future integration.
- Deployment and service configuration will depend on subscription availability, permissions and budget.

---

## Project Scope

- Shipment locations and status updates are managed by the application.
- GPS tracking is simulated rather than connected to live carrier systems.
- Real-time carrier integrations are outside the current implementation.
- Inventory monitoring is based on application-managed stock information.
- Cloud deployment depends on Azure subscription availability.
- Azure resources will be selected based on functionality, availability and cost.

---

## Project Status

| Area | Status |
|---|---|
| Frontend Development | Completed |
| Backend Development | Completed |
| Shipment Management | Completed |
| Inventory Management | Completed |
| Email Notifications | Tested |
| Database Integration | Tested |
| Docker Integration | Completed |
| Docker Image Builds | Completed |
| Azure Container Registry | Completed |
| Prometheus Integration | Completed |
| Grafana Dashboard | Configured |
| Prometheus Metrics Endpoint | Tested |
| Automated API Testing | Configured |
| Terraform Preparation | Validated Locally |
| Jenkins CI/CD Pipeline | Successfully Executed |
| Azure Container Apps Deployment | Pending |
| Remaining Azure Integrations | Planned |

---

## Future Enhancements

- Complete Azure cloud deployment.
- Integrate the remaining Azure services.
- Implement automated Azure deployment through Jenkins.
- Enhance application monitoring and logging.
- Introduce interactive shipment maps.
- Expand operational reporting capabilities.
- Improve application security and access management.

---

## Project Information

**Project Name:** NEXUS

**Project Title:** Intelligent Supply Chain Visibility and Operations Platform

**Project Focus:**
- Cloud Engineering
- Microsoft Azure
- DevOps Automation
- Infrastructure as Code
- Containerization
- CI/CD
- Application Monitoring

**GitHub Repository:**

https://github.com/najiya-327/NEXUS

---