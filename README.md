# NEXUS – Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a full-stack supply chain visibility and operations platform designed to manage shipments, monitor inventory, track delivery progress, identify potential delays, and provide operational insights through an integrated web application.

The project combines full-stack application development, Docker containerization, Microsoft Azure cloud infrastructure, Infrastructure as Code (IaC), Jenkins CI/CD automation, and application monitoring.

It demonstrates an end-to-end cloud engineering workflow, from application development and containerization to cloud deployment, automated delivery, and observability.

---

## Key Features

- **Dashboard:** Centralized overview of shipments, inventory, and operational metrics.
- **Shipment Management:** Register shipments and manage delivery information and status.
- **Shipment Tracking:** Track shipment locations with map-based visualization.
- **Shipment History:** View shipment progress and historical status updates.
- **Delivery Delay Classification:** Rule-based classification of shipments as On Track, At Risk, Due Today, Overdue, or Delivered.
- **Inventory Management:** Manage warehouse inventory and stock quantities.
- **Low-Stock Monitoring:** Identify products that reach their configured stock thresholds.
- **Reports:** Generate operational summaries for shipments and inventory.
- **Document Management:** Support shipment document storage through Azure Blob Storage integration.
- **Email Notifications:** Integrated email notification functionality.
- **Application Monitoring:** Prometheus metrics, Grafana dashboards, and Azure Application Insights integration.

---

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Containerization | Docker, Docker Compose |
| Cloud Platform | Microsoft Azure |
| Container Deployment | Azure Container Apps |
| Container Registry | Azure Container Registry |
| Storage | Azure Storage, Azure Files, Azure Blob Storage |
| Secrets Management | Azure Key Vault |
| Identity and Authentication | Azure Managed Identity |
| Application Monitoring | Azure Application Insights |
| Logging | Azure Log Analytics |
| CI/CD | Jenkins |
| Infrastructure as Code | Terraform |
| Metrics Collection | Prometheus |
| Monitoring Dashboards | Grafana |
| Version Control | Git, GitHub |

---

## System Architecture

The NEXUS architecture integrates a React frontend, FastAPI backend, persistent database storage, Azure services, automated CI/CD, and monitoring components.

### Application Architecture

```text
                   USERS
                     |
                     v
              REACT FRONTEND
                     |
                     v
              FASTAPI BACKEND
                     |
          +----------+-----------+
          |          |           |
          v          v           v
       SHIPMENT   INVENTORY   DOCUMENT
       MANAGEMENT MANAGEMENT  MANAGEMENT
          |          |           |
          v          v           v
       SQLALCHEMY / SQLITE    AZURE BLOB
          |                   STORAGE
          v
      AZURE FILES
   PERSISTENT STORAGE
```

### CI/CD and Deployment Architecture

```text
                 GITHUB
                    |
                    v
                 JENKINS
                    |
          +---------+----------+
          |         |          |
          v         v          v
       SOURCE    BACKEND    TERRAFORM
       CHECKS     TESTS     VALIDATION
          |
          v
     DOCKER IMAGE BUILD
          |
     +----+-----+
     |          |
     v          v
  BACKEND    FRONTEND
   IMAGE       IMAGE
     |          |
     +-----+----+
           |
           v
  AZURE CONTAINER REGISTRY
           |
           v
   AZURE CONTAINER APPS
      +------------+
      |            |
      v            v
   FRONTEND     BACKEND
```

### Monitoring Architecture

```text
              NEXUS APPLICATION
                     |
          +----------+-----------+
          |          |           |
          v          v           v
      PROMETHEUS  APPLICATION  AZURE
        METRICS    TELEMETRY   LOGS
          |          |           |
          v          v           v
       GRAFANA    APPLICATION  LOG
      DASHBOARDS   INSIGHTS   ANALYTICS
```

---

## Azure Cloud Infrastructure

NEXUS uses Microsoft Azure services for cloud infrastructure, container deployment, storage, identity management, and application monitoring.

### Azure Resources

| Azure Resource | Resource Name |
|---|---|
| Resource Group | `nexus-resource-group` |
| Region | Central India |
| Container Apps Environment | `nexus-resource-group-environment` |
| Frontend Container App | `nexus-frontend` |
| Backend Container App | `nexus-backend` |
| Azure Container Registry | `nexusap2026registry` |
| Storage Account | `nexusapstorage2026` |
| Azure Files Share | `nexusdata` |
| Key Vault | `nexus-keyvault-2026` |
| Application Insights | `nexus-application-insights` |
| Log Analytics Workspace | `nexus-resource-group-logs` |

### Azure Implementation

- Deployed frontend and backend containers using Azure Container Apps.
- Built and stored application container images in Azure Container Registry.
- Configured Azure Storage for application data and document storage integration.
- Used Azure Files for persistent database storage.
- Integrated Azure Blob Storage for shipment document management.
- Integrated Azure Key Vault for secret management.
- Configured Azure Managed Identity for resource authentication.
- Integrated Application Insights for application telemetry and monitoring.
- Used Log Analytics for backend diagnostic logs.

---

## Docker Containerization

The NEXUS application is containerized using Docker and Docker Compose.

The local environment includes four services:

| Container | Purpose |
|---|---|
| `nexus-frontend` | React frontend |
| `nexus-backend` | FastAPI backend |
| `nexus-prometheus` | Application metrics collection |
| `nexus-grafana` | Monitoring dashboards |

### Run Locally

**1. Clone the repository**

```bash
git clone https://github.com/najiya-327/NEXUS.git
cd NEXUS
```

**2. Start the application**

```bash
docker compose up -d --build
```

**3. Check running containers**

```bash
docker ps
```

**4. Stop the application**

```bash
docker compose down
```

---

## Jenkins CI/CD Pipeline

NEXUS includes a Jenkins-based CI/CD pipeline that automates source code verification, backend testing, infrastructure validation, Docker image creation, registry publishing, and Azure deployment.

**Jenkins Job:** `NEXUS-Pipeline`

### Pipeline Stages

1. Checkout SCM
2. Verify Source Code
3. Backend Automated Tests
4. Terraform Format
5. Terraform Validate
6. Verify Docker
7. Verify Azure CLI
8. Azure Login
9. Build Backend Docker Image
10. Build Frontend Docker Image
11. Push Images to Azure Container Registry
12. Deploy to Azure Container Apps
13. Post Actions

### CI/CD Implementation

- Integrated Jenkins with the GitHub repository.
- Automated source code verification.
- Configured backend automated testing using pytest.
- Integrated Terraform formatting and validation.
- Automated Docker image builds for frontend and backend.
- Configured Azure authentication for deployment operations.
- Integrated Azure Container Registry for container image publishing.
- Configured Azure Container Apps deployment stages.

### Successful Pipeline Evidence

A successful Jenkins pipeline execution is included in the project evidence gallery.

The documented Build #26 demonstrates the CI/CD workflow and successful execution of the pipeline stages.

---

## Automated Backend Testing

The backend includes automated API tests implemented using pytest and FastAPI TestClient.

The Jenkins pipeline executes the backend test suite to validate important application operations.

### Test Coverage

| Test Case | Description |
|---|---|
| Health Check | Verifies backend health endpoint |
| Shipment Registration | Tests shipment creation |
| Duplicate Shipment | Verifies duplicate shipment rejection |
| Shipment Retrieval | Tests retrieving shipment information |
| Shipment Status Update | Tests shipment status changes |
| Invalid Status | Validates invalid shipment status handling |
| Inventory Registration | Tests inventory creation |
| Low-Stock Detection | Verifies low-stock identification |
| Inventory Quantity Update | Tests inventory quantity updates |
| Dashboard and Reports | Tests dashboard and report information |

**Verified test result:** 10 passed.

---

## Infrastructure as Code – Terraform

Terraform is used to define and validate infrastructure configuration.

### Implemented Activities

- Terraform configuration formatting.
- Terraform initialization.
- Terraform validation.
- Infrastructure configuration management.
- Integration of Terraform validation into the Jenkins pipeline.

The Jenkins pipeline includes automated Terraform formatting and validation stages.

---

## Monitoring and Observability

NEXUS integrates application monitoring and observability through Prometheus, Grafana, and Azure monitoring services.

### Prometheus

Prometheus collects backend application metrics through the FastAPI metrics endpoint.

Implemented monitoring activities include:

- Backend metrics collection.
- Metrics endpoint integration.
- Prometheus target health verification.
- Prometheus alert rule verification.
- Integration with Grafana dashboards.

Metrics endpoint:

```text
/metrics
```

### Grafana

Grafana provides monitoring dashboards and visualizations using Prometheus metrics.

Monitoring evidence includes:

- NEXUS Monitoring Dashboard.
- Application monitoring visualizations.
- Prometheus target health verification.
- Prometheus alert rule verification.

### Azure Application Insights

Application Insights provides application telemetry and monitoring capabilities.

Implemented integration includes:

- Application performance monitoring.
- Application metrics.
- Backend application telemetry.
- Integration with Azure monitoring services.

### Azure Log Analytics

Log Analytics supports backend diagnostic log analysis and centralized log monitoring.

### Backend Health Check

The backend provides a health endpoint:

```text
/health
```

Example response:

```json
{
  "status": "healthy",
  "application": "NEXUS"
}
```

---

## Backend REST API

The FastAPI backend exposes REST endpoints for application operations.

| Endpoint | Purpose |
|---|---|
| `/` | Backend welcome endpoint |
| `/health` | Application health check |
| `/docs` | Interactive API documentation |
| `/metrics` | Prometheus metrics |
| `/dashboard` | Dashboard information |
| `/shipments` | Shipment management |
| `/inventory` | Inventory management |
| `/inventory/low-stock` | Low-stock information |
| `/reports` | Operational reports |
| `/delay-predictions` | Delivery delay classifications |
| `/shipments/{tracking_number}/documents` | Shipment document management |

Interactive API documentation is provided through FastAPI Swagger UI at:

```text
/docs
```

---

## Project Structure

```text
NEXUS/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── notifications.py
│   ├── requirements.txt
│   ├── tests/
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── nginx.conf
│
├── docs/
│   └── screenshots/
│
├── monitoring/
│
├── infrastructure/
│   └── terraform/
│
├── docker-compose.yml
├── Jenkinsfile
├── README.md
└── .gitignore
```

---

## Project Screenshots and Evidence

The following screenshots document the NEXUS application, Azure infrastructure, CI/CD pipeline, and monitoring implementation.

### 1. Application Interface

**NEXUS Dashboard**

![NEXUS Dashboard](docs/screenshots/Screenshot%201%20%E2%80%94%20NEXUS%20Dashboard.png)

**Shipment Management**

![Shipment Management](docs/screenshots/Screenshot%202%20%E2%80%94%20Shipment%20Management.png)

**Shipment History**

![Shipment History](docs/screenshots/Screenshot%203%20%E2%80%94%20Shipment%20History.png)

**Map Tracking**

![Map Tracking](docs/screenshots/Screenshot%204%20%E2%80%94%20Map%20Tracking.png)

**Inventory and Reports**

![Inventory and Reports](docs/screenshots/Screenshot%205%20%E2%80%94%20Inventory%20and%20Reports.png)

### 2. Azure Infrastructure Evidence

**Azure Resource Group**

![Azure Resource Group](docs/screenshots/06-Azure-Resource-Group.png)

**Frontend Container App**

![Frontend Container App](docs/screenshots/07-Azure-Frontend-Container-App.png)

**Backend Container App**

![Backend Container App](docs/screenshots/08-Azure-Backend-Container-App.png)

**Azure Container Registry**

![Azure Container Registry](docs/screenshots/09-Azure-Container-Registry.png)

**Container Registry Repositories**

![Container Registry Repositories](docs/screenshots/10.repositories.png.png)

**Backend Image Tags**

![Backend Image Tags](docs/screenshots/11-NEXUS-Backend-Image-Tags.png..png)

**Frontend Image Tags**

![Frontend Image Tags](docs/screenshots/12-NEXUS-Frontend-Image-Tags.png)

**Azure Storage Account**

![Azure Storage Account](docs/screenshots/13-Azure-Storage-Account.png)

**Azure Blob Storage Documents**

![Blob Storage Documents](docs/screenshots/14-NEXUS-Blob-Storage-Documents.png)

**Azure Files Database Persistence**

![Azure Files Database Persistence](docs/screenshots/15-NEXUS-Azure-Files-Database-Persistence.png)

**Azure Application Insights**

![Azure Application Insights](docs/screenshots/16-NEXUS-Azure-Application-Insights.png)

**Application Insights Metrics**

![Application Insights Metrics](docs/screenshots/17-NEXUS-Application-Insights-Metrics.png)

**Azure Backend Logs**

![Azure Backend Logs](docs/screenshots/18-NEXUS-Azure-Backend-Logs.png)

**Terraform Validation**

![Terraform Validation](docs/screenshots/19-NEXUS-Terraform-Validation.png)

**Jenkins Successful Pipeline – Build #26**

![Jenkins Pipeline Build](docs/screenshots/20.NEXUS-Jenkins-Pipeline-Build-26-Success.png)

**Azure Key Vault**

![Azure Key Vault](docs/screenshots/21-NEXUS-Azure-Key-Vault-Overview.png)

### 3. Monitoring Evidence

**Prometheus and Grafana Monitoring**

![Prometheus and Grafana](docs/screenshots/22-NEXUS-Prometheus-Grafana-Monitoring.png)

**Grafana Monitoring Dashboard Verification**

![Grafana Dashboard Verification](docs/screenshots/NEXUS_Grafana_Monitoring_Dashboard_Verification.png)

**Prometheus Alert Rule Verification**

![Prometheus Alert Rule Verification](docs/screenshots/NEXUS_Prometheus_Alert_Rule_Verification.png)

**Prometheus Target Health Verification**

![Prometheus Target Health Verification](docs/screenshots/NEXUS_Prometheus_Target_Health_Verification.png)

---

## Security and Configuration

NEXUS incorporates cloud security and configuration practices, including:

- Azure Key Vault integration for secret management.
- Azure Managed Identity for resource authentication.
- Environment-based application configuration.
- Container image management through Azure Container Registry.
- Separation of frontend and backend services.
- Secure handling of application configuration and credentials.

Sensitive credentials and configuration values should be maintained outside source control.

---

## Learning Outcomes

This project demonstrates practical experience in:

- Full-stack application development.
- REST API development using Python and FastAPI.
- React frontend development and integration.
- Docker containerization and Docker Compose.
- Microsoft Azure cloud infrastructure and deployment.
- Azure Container Apps and Azure Container Registry.
- Azure Storage, Azure Files, and Blob Storage integration.
- Azure Key Vault and Managed Identity.
- Jenkins CI/CD pipeline automation.
- Automated backend testing using pytest.
- Terraform infrastructure formatting and validation.
- Prometheus metrics collection.
- Grafana monitoring dashboards.
- Application observability and cloud logging.
- Git and GitHub version control.

---

## Conclusion

NEXUS brings together supply chain application development and modern cloud engineering practices in a unified platform.

The project demonstrates the integration of frontend and backend development, containerization, Microsoft Azure cloud services, automated CI/CD, Infrastructure as Code, application testing, and monitoring.

By combining these technologies into a single application, NEXUS provides an end-to-end demonstration of building, containerizing, deploying, and monitoring a cloud-based supply chain operations platform.

---

**Developed by:** Najiya A P

**GitHub Profile:** [najiya-327](https://github.com/najiya-327)

**Project Repository:** [NEXUS](https://github.com/najiya-327/NEXUS)