# NEXUS â€“ Intelligent Supply Chain Visibility and Operations Platform

NEXUS is a full-stack supply chain visibility and operations platform designed to manage shipments, monitor inventory, track delivery progress, identify potential delays, and provide operational insights through an integrated web application.

The project combines application development, containerization, Azure cloud deployment, Infrastructure as Code, CI/CD automation, and monitoring.

## Key Features

- **Dashboard:** Overview of shipments, inventory, and operational metrics.
- **Shipment Management:** Register shipments and manage delivery information and status.
- **Shipment Tracking:** Track shipment locations with map-based visualization.
- **Shipment History:** View shipment progress and status updates.
- **Delay Prediction:** Rule-based delivery classification to identify shipments that are on track, at risk, due today, or overdue.
- **Inventory Management:** Manage warehouse inventory and stock quantities.
- **Low-Stock Monitoring:** Identify products that reach their configured stock thresholds.
- **Reports:** View shipment and inventory summaries.
- **Document Management:** Support for shipment documents using Azure Blob Storage integration.
- **Notifications:** Email notification integration.
- **Monitoring:** Prometheus metrics, Grafana dashboards, and Azure Application Insights integration.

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
| Identity | Azure Managed Identity |
| Application Monitoring | Azure Application Insights |
| Logging | Azure Log Analytics |
| CI/CD | Jenkins |
| Infrastructure as Code | Terraform |
| Metrics Monitoring | Prometheus |
| Monitoring Dashboards | Grafana |
| Version Control | Git, GitHub |

## System Architecture

```text
                  Users
                    |
                    v
             React Frontend
                    |
                    v
              FastAPI Backend
                    |
          +---------+----------+
          |         |          |
          v         v          v
       SQLite   Azure Blob   Shipment &
       Database  Storage     Inventory APIs
          |
          v
     Azure Files
   Database Persistence


             CI/CD Pipeline
                    |
                    v
                 Jenkins
                    |
          +---------+----------+
          |                    |
          v                    v
     Docker Build         Terraform
          |
          v
   Azure Container Registry
          |
          v
   Azure Container Apps
    +---------------+
    | Frontend      |
    | Backend       |
    +---------------+


          Monitoring
               |
     +---------+----------+
     |         |          |
     v         v          v
 Prometheus  Grafana  Azure Monitor
```

## Azure Cloud Infrastructure

The NEXUS application uses Microsoft Azure services for cloud infrastructure, container deployment, storage, identity, and monitoring.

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
- Built and stored application images in Azure Container Registry.
- Configured Azure Storage for application data and document storage integration.
- Used Azure Files for persistent database storage.
- Integrated Azure Key Vault for secret management.
- Configured managed identity for Azure resource access.
- Integrated Azure Application Insights and Log Analytics for application monitoring and logs.

## Docker Containerization

The application is containerized using Docker and Docker Compose.

The local environment includes four services:

| Container | Purpose |
|---|---|
| `nexus-frontend` | React frontend |
| `nexus-backend` | FastAPI backend |
| `nexus-prometheus` | Metrics collection |
| `nexus-grafana` | Monitoring dashboards |

### Run Locally

Clone the repository:

```bash
git clone https://github.com/najiya-327/NEXUS.git
cd NEXUS
```

Start the application:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker ps
```

Stop the application:

```bash
docker compose down
```

## Jenkins CI/CD Pipeline

NEXUS includes an automated Jenkins pipeline for application validation, container image creation, registry publishing, and Azure deployment.

**Jenkins Job:** `NEXUS-Pipeline`

### Pipeline Stages

1. Checkout SCM
2. Verify Source Code
3. Backend Automated Tests
4. Terraform Format and Validation
5. Verify Docker and CLI
6. Azure Login
7. Build Backend and Frontend Docker Images
8. Push Images to Azure Container Registry
9. Deploy to Azure Container Apps
10. Post Actions

The pipeline automates the application delivery workflow and integrates GitHub, Docker, Azure Container Registry, and Azure Container Apps.

## Infrastructure as Code â€“ Terraform

Terraform is used to define and validate infrastructure configuration.

Implemented activities include:

- Terraform configuration formatting.
- Terraform initialization and validation.
- Infrastructure configuration management.
- Integration of Terraform validation into the Jenkins pipeline.

## Monitoring and Observability

NEXUS integrates monitoring at both application and infrastructure levels.

### Prometheus

- Collects backend application metrics.
- Uses the FastAPI metrics endpoint.
- Provides monitoring data for Grafana.

Metrics endpoint:

```text
/metrics
```

### Grafana

- NEXUS Monitoring Dashboard.
- Application monitoring visualizations.
- Prometheus target health verification.
- Prometheus alert rule verification.

### Azure Application Insights

- Application performance monitoring.
- Application metrics.
- Backend diagnostic logs through Azure monitoring services.

### Health Check

Backend health endpoint:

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

## Backend API

The FastAPI backend provides REST endpoints for application operations.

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

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## Project Structure

```text
NEXUS/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ main.py
â”‚   â”œâ”€â”€ database.py
â”‚   â”œâ”€â”€ models.py
â”‚   â”œâ”€â”€ notifications.py
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â””â”€â”€ Dockerfile
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â””â”€â”€ nginx.conf
â”‚
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ screenshots/
â”‚
â”œâ”€â”€ monitoring/
â”‚
â”œâ”€â”€ terraform/
â”‚
â”œâ”€â”€ docker-compose.yml
â”œâ”€â”€ Jenkinsfile
â”œâ”€â”€ README.md
â””â”€â”€ .gitignore
```

## Project Screenshots and Evidence

The following screenshots document the NEXUS application, Azure infrastructure, CI/CD pipeline, and monitoring implementation.

### 1. Application Interface

**NEXUS Dashboard**

![NEXUS Dashboard](docs/screenshots/Screenshot 1 — NEXUS Dashboard.png)

**Shipment Management**

![Shipment Management](docs/screenshots/Screenshot 2 — Shipment Management.png)

**Shipment History**

![Shipment History](docs/screenshots/Screenshot 3 — Shipment History.png)

**Map Tracking**

![Map Tracking](docs/screenshots/Screenshot 4 — Map Tracking.png)

**Inventory and Reports**

![Inventory and Reports](docs/screenshots/Screenshot 5 — Inventory and Reports.png)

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

**Jenkins Successful Pipeline Build**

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

## Security and Configuration

The project incorporates cloud security and configuration practices, including:

- Azure Key Vault integration for secret management.
- Managed identity for Azure resource authentication.
- Environment-based application configuration.
- Container image management through Azure Container Registry.
- Separation of frontend and backend services.

Sensitive credentials and configuration values should be maintained outside source control.

## Learning Outcomes

This project demonstrates practical experience in:

- Full-stack application development.
- REST API development using FastAPI.
- React frontend integration.
- Docker containerization and orchestration.
- Microsoft Azure cloud deployment.
- Azure storage and identity integration.
- Jenkins CI/CD pipeline automation.
- Terraform infrastructure validation.
- Prometheus and Grafana monitoring.
- Application observability and cloud logging.
- Git and GitHub version control.

## Conclusion

NEXUS brings together supply chain application development and modern cloud engineering practices in a unified platform. It demonstrates the integration of frontend and backend development, containerization, Azure cloud services, automated CI/CD, Infrastructure as Code, and monitoring.

The project provides an end-to-end demonstration of building, deploying, and monitoring a cloud-based application.

---

**Developed by:** Najiya A P  
**GitHub:** [najiya-327](https://github.com/najiya-327)  
**Repository:** [NEXUS](https://github.com/najiya-327/NEXUS)
