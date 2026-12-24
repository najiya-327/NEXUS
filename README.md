# NEXUS
## Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a web-based supply chain visibility and operations platform designed to help businesses manage shipments, monitor inventory and track daily operational activities through a centralized dashboard.

The platform provides shipment management, inventory monitoring, rule-based delivery delay prediction, email notifications, operational reports and application monitoring.

It combines application development, containerization, Infrastructure as Code, CI/CD automation and Microsoft Azure cloud deployment to demonstrate a practical cloud engineering solution.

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

### 3. Delivery Delay Prediction
- Evaluate shipment delivery dates and current statuses.
- Identify shipments that are overdue.
- Highlight shipments due within the next three days.
- Classify shipments as On Track, At Risk, Due Today, Overdue or Delivered.
- Display delivery risk summaries on the dashboard.

The feature uses rule-based classification based on expected delivery dates and shipment status. It does not use machine learning.

### 4. Operations Dashboard
- View total shipments.
- Monitor shipment statuses.
- Track delayed and delivered shipments.
- View delivery risk predictions.
- Monitor inventory levels.
- Identify low-stock items.

### 5. Email Notifications
- Send notifications for low-stock inventory.
- Support shipment-related notifications.
- Configure notification settings using environment variables.

### 6. Reports
- Shipment summaries.
- Delivery status information.
- Inventory summaries.
- Low-stock information.

### 7. Application Monitoring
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
| Database | SQLite, SQLAlchemy |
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
- SQLAlchemy manages database operations.
- Rule-based logic evaluates delivery risks.

### Containerization Layer
- Docker packages the frontend and backend applications.
- Docker Compose manages local application containers.
- Azure Container Registry stores application container images.

### DevOps Layer
- GitHub manages source code.
- Jenkins automates source verification, testing, infrastructure validation, Docker image building and Azure deployment.
- Terraform manages infrastructure configuration.
- Pytest performs automated backend API testing.

### Monitoring Layer
- Prometheus collects application metrics.
- Grafana provides monitoring dashboards.
- Azure Application Insights monitors the deployed backend.

### Cloud Layer
- Microsoft Azure hosts the frontend and backend applications.
- Azure Container Registry stores container images.
- Azure Key Vault provides secret management.
- Azure Storage provides Blob and Queue Storage capabilities.
- Log Analytics supports application monitoring and logging.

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

Note: These Azure URLs depend on the Azure deployment and subscription remaining active.

### Additional Azure Resources

| Azure Service | Purpose | Implementation Status |
|---|---|---|
| Azure Container Registry | Store Docker images | Deployed and used |
| Azure Container Apps | Host frontend and backend | Deployed |
| Azure Storage Account | Provide storage capabilities | Created |
| Azure Blob Storage | Store documents and files | Container created |
| Azure Queue Storage | Store shipment update messages | Queue created |
| Azure Key Vault | Manage application secrets | Created and configured |
| Azure Application Insights | Monitor application requests | Integrated with backend |
| Log Analytics Workspace | Collect and analyse logs | Deployed |
| Azure Virtual Network | Provide network infrastructure | Created; application integration not verified |
| Microsoft Entra ID | Identity and access management | Used for Azure authentication |

A system-assigned managed identity is also enabled for the backend Container App.

Note: Blob Storage and Queue Storage have been provisioned, but their full application-level integration has not been verified. The Virtual Network has been created, but Container Apps network integration has not been confirmed.

---

## Local Application Setup

### Requirements
- Python 3.12
- Node.js
- Docker Desktop
- Git
- Terraform
- Jenkins (for CI/CD automation)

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

Jenkins automates source code verification, backend testing, infrastructure validation, Docker image building and Azure deployment.

### Pipeline Stages

1. Source code checkout from GitHub.
2. Source code verification.
3. Backend automated testing.
4. Terraform formatting.
5. Terraform initialization.
6. Terraform validation.
7. Docker and Azure CLI verification.
8. Azure authentication using service principal credentials.
9. Backend Docker image build.
10. Frontend Docker image build.
11. Push container images to Azure Container Registry.
12. Deploy frontend and backend to Azure Container Apps.

### Pipeline Testing Results

The Jenkins pipeline has been successfully executed.

- GitHub source code checkout: Successful.
- Backend automated tests: 10 passed.
- Terraform formatting: Passed.
- Terraform validation: Passed.
- Docker verification: Passed.
- Azure CLI verification: Passed.
- Azure authentication: Successful.
- Backend Docker image build: Successful.
- Frontend Docker image build: Successful.
- Azure Container Registry image push: Successful.
- Azure Container Apps deployment: Successful.

---

## Infrastructure as Code

Terraform is used to define and validate infrastructure configuration.

The project includes Azure infrastructure configuration for resources such as:

- Azure Resource Group.
- Azure Container Registry.
- Azure Container Apps Environment.
- Log Analytics Workspace.

Terraform formatting and validation are included in the Jenkins pipeline.

The application deployment is automated through Jenkins, while Terraform is used for infrastructure configuration validation. Automatic provisioning of all Azure resources through Terraform is not currently implemented.

---

## Application Testing

The backend API has been tested using the FastAPI Swagger interface.

### Shipment Testing
- Register a shipment.
- Retrieve shipment information.
- Update shipment status.
- Update shipment location.
- Evaluate delivery risk predictions.

### Inventory Testing
- Register inventory items.
- Retrieve inventory information.
- Detect low-stock items.
- Update inventory quantities.

### Dashboard and Reports
- Verify shipment summaries.
- Verify delivery prediction summaries.
- Verify inventory summaries.
- Check low-stock information.
- Generate operational reports.

The backend includes 10 automated tests, which passed during Jenkins pipeline execution.

The frontend was also verified against the backend, with shipment, delivery prediction and inventory information displayed correctly.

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
- Delivery delay prediction uses rule-based classification, not machine learning.
- Real-time carrier integrations are outside the current implementation.
- Inventory monitoring is based on application-managed stock information.
- SQLite is used for database storage, with persistent storage configured for the deployed backend.
- Blob Storage and Queue Storage have been provisioned, but full application-level integration is not verified.
- Automated cloud deployment is implemented through Jenkins, while automatic provisioning of all Azure infrastructure through Terraform remains a future enhancement.

---

## Project Status

| Area | Status |
|---|---|
| Frontend Development | Completed |
| Backend Development | Completed |
| Shipment Management | Completed |
| Inventory Management | Completed |
| Delivery Delay Prediction | Completed |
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
| Jenkins CI/CD Pipeline | Successfully Executed |
| Azure Blob Storage | Provisioned |
| Azure Queue Storage | Provisioned |
| Azure Key Vault | Configured |
| Azure Virtual Network | Created |
| Automated Azure Deployment through Jenkins | Completed |
| Full Terraform Infrastructure Provisioning | Future Enhancement |

---

## Future Enhancements

- Integrate Azure Blob Storage with application document management.
- Integrate Azure Queue Storage with shipment processing.
- Improve database capabilities using a managed cloud database.
- Enhance application monitoring and logging.
- Introduce interactive shipment maps.
- Expand operational reporting capabilities.
- Improve application security and access management.
- Extend automated infrastructure provisioning through Terraform.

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
- Supply Chain Operations

**GitHub Repository:**

https://github.com/najiya-327/NEXUS