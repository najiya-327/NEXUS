# NEXUS
## Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a web-based supply chain visibility and operations platform designed to help businesses manage shipments, monitor inventory and track daily operational activities through a centralized dashboard.

The platform provides shipment management, inventory monitoring, email notifications, operational reports and application monitoring.

It combines application development, containerization, Infrastructure as Code, CI automation and Microsoft Azure cloud deployment to demonstrate a practical cloud engineering solution.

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
- Generate low-stock notifications.

### 3. Operations Dashboard
- View total shipments.
- Monitor shipments in transit.
- Track delayed and delivered shipments.
- View inventory levels.
- Identify low-stock items.

### 4. Email Notifications
- Send notifications for low-stock inventory.
- Support shipment-related notifications.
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
- Azure Application Insights monitors cloud application requests and failures.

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
| CI/CD Automation | Jenkins |
| Automated Testing | Pytest |
| Version Control | Git and GitHub |
| Container Registry | Azure Container Registry |
| Cloud Application Hosting | Azure Container Apps |
| Application Monitoring | Prometheus |
| Monitoring Dashboard | Grafana |
| Cloud Application Insights | Azure Application Insights |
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
- Docker Compose manages local application containers.
- Azure Container Registry stores application container images.

### DevOps Layer
- GitHub manages source code.
- Jenkins automates source verification, testing and Docker image builds.
- Terraform manages infrastructure configuration.
- Pytest performs automated backend API testing.

### Monitoring Layer
- Prometheus collects application metrics.
- Grafana provides monitoring dashboards.
- Azure Application Insights monitors the deployed backend.

### Cloud Layer
- Microsoft Azure hosts the frontend and backend applications.
- Azure Container Registry stores container images.
- Azure Key Vault manages application secrets.
- Azure Storage provides Blob and Queue Storage capabilities.
- Azure Log Analytics supports application monitoring and logging.

---

## Azure Cloud Deployment

NEXUS has been deployed on Microsoft Azure using Azure Container Apps.

### Deployed Application

| Component | Azure Deployment |
|---|---|
| Frontend | Azure Container Apps |
| Backend | Azure Container Apps |
| Container Images | Azure Container Registry |
| Application Monitoring | Azure Application Insights |
| Logs | Log Analytics Workspace |

### Live Application URLs

| Component | Address |
|---|---|
| Frontend | https://nexus-frontend.calmmushroom-9940e319.centralindia.azurecontainerapps.io |
| Backend API | https://nexus-backend.calmmushroom-9940e319.centralindia.azurecontainerapps.io |
| API Documentation | https://nexus-backend.calmmushroom-9940e319.centralindia.azurecontainerapps.io/docs |
| Health Check | https://nexus-backend.calmmushroom-9940e319.centralindia.azurecontainerapps.io/health |

### Additional Azure Resources

| Azure Service | Purpose | Implementation Status |
|---|---|---|
| Azure Container Registry | Store Docker images | Deployed and used |
| Azure Container Apps | Host frontend and backend | Deployed and running |
| Azure Storage Account | Provide storage capabilities | Created |
| Azure Blob Storage | Store documents and files | Container created |
| Azure Queue Storage | Store shipment update messages | Queue created |
| Azure Key Vault | Manage application secrets | Created and configured |
| Azure Application Insights | Monitor application requests | Integrated with backend |
| Log Analytics Workspace | Collect and analyse logs | Deployed |
| Azure Virtual Network | Provide network infrastructure | Created; application integration not verified |
| Microsoft Entra ID | Identity and access management | Used for Azure authentication |

A system-assigned managed identity is also enabled for the backend Container App.

Note: The Blob Storage and Queue Storage resources have been created, but their full integration with the application has not been verified. The Virtual Network has been created, but Container Apps network integration has not been confirmed.

---

## Local Application Setup

### Requirements

- Python 3.12
- Node.js
- Docker Desktop
- Git
- Terraform
- Jenkins (for CI automation)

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

## Local Application URLs

| Component | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |
| Prometheus Metrics | http://localhost:8000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

---

## CI/CD Pipeline

Jenkins is used to automate source code verification, backend testing, infrastructure validation and Docker image builds.

### Pipeline Stages

1. Source code checkout from GitHub.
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

### Pipeline Testing Results

The Jenkins pipeline has been successfully executed.

- GitHub source code checkout: Successful.
- Backend automated tests: 10 passed.
- Terraform formatting: Passed.
- Terraform validation: Passed.
- Docker verification: Passed.
- Backend Docker image build: Successful.
- Frontend Docker image build: Successful.

The current Jenkins pipeline performs continuous integration and Docker image building. Automated pushing to Azure Container Registry and deployment to Azure Container Apps are not yet configured in Jenkins.

---

## Infrastructure as Code

Terraform is used to define and validate infrastructure configuration.

The project includes Azure infrastructure configuration for resources such as:

- Azure Resource Group.
- Azure Container Registry.
- Azure Container Apps Environment.
- Log Analytics Workspace.

Terraform formatting and validation have been successfully performed through Jenkins.

The Azure application deployment was completed using Azure tools. The current Jenkins pipeline validates Terraform configuration but does not automatically provision the Azure infrastructure.

---

## Application Testing

The backend API has been tested using the FastAPI Swagger interface.

### Shipment Testing
- Register a shipment.
- Retrieve shipment information.
- Update shipment status.
- Update shipment location.

### Inventory Testing
- Register inventory items.
- Retrieve inventory information.
- Detect low-stock items.
- Update inventory quantities.

### Dashboard and Reports
- Verify shipment summaries.
- Verify inventory summaries.
- Check low-stock information.
- Generate operational reports.

The tested API endpoints returned successful responses.

The frontend was also verified against the deployed backend, with shipment and inventory information displayed correctly.

---

## Monitoring and Observability

### Prometheus
- Collects backend application metrics.
- Scrapes the FastAPI `/metrics` endpoint.
- Backend target verified as UP.

### Grafana
- Displays NEXUS application monitoring dashboards.
- Shows API error counts.
- Displays API response-time metrics.

### Azure Application Insights
- Integrated with the deployed backend.
- Collects application request telemetry.
- Supports monitoring of request activity and failures.

---

## Project Scope and Limitations

- Shipment locations and status updates are managed by the application.
- GPS tracking is simulated rather than connected to live carrier systems.
- Real-time carrier integrations are outside the current implementation.
- Inventory monitoring is based on application-managed stock information.
- SQLite is currently used for database storage; production-grade persistent database storage has not been implemented.
- Azure Blob and Queue Storage have been provisioned, but application-level integration is not yet verified.
- Automated Azure deployment through Jenkins is a future enhancement.

---

## Project Status

| Area | Status |
|---|---|
| Frontend Development | Completed |
| Backend Development | Completed |
| Shipment Management | Completed |
| Inventory Management | Completed |
| Email Notification Functionality | Tested |
| Database Integration | Tested |
| Docker Integration | Completed |
| Azure Container Registry | Deployed and Used |
| Azure Container Apps Deployment | Completed |
| Application Insights Integration | Completed |
| Prometheus Integration | Verified |
| Grafana Dashboard | Verified |
| Automated API Testing | 10 Tests Passed |
| Terraform Formatting and Validation | Passed |
| Jenkins CI Pipeline | Successfully Executed |
| Azure Blob Storage | Provisioned |
| Azure Queue Storage | Provisioned |
| Azure Key Vault | Configured |
| Azure Virtual Network | Created |
| Automated Azure Deployment through Jenkins | Future Enhancement |

---

## Future Enhancements

- Implement automated Azure deployment through Jenkins.
- Integrate Azure Blob Storage with application document management.
- Integrate Azure Queue Storage with shipment processing.
- Improve database persistence using a managed cloud database.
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