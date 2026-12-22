pipeline {
    agent any

    environment {
        PROJECT_NAME = 'NEXUS'
        DOCKER_BACKEND_IMAGE = 'nexus-backend'
        DOCKER_FRONTEND_IMAGE = 'nexus-frontend'

        DOCKER_CLI = 'C:/Users/Lenovo/AppData/Local/Programs/DockerDesktop/resources/bin/docker.exe'
        AZURE_CLI = 'C:/Program Files/Microsoft SDKs/Azure/CLI2/wbin/az.cmd'

        AZURE_TENANT_ID = 'dd80df98-5bcf-4b69-9eaf-1e0177782169'
        AZURE_SUBSCRIPTION_ID = 'ec7525ad-0795-48b9-95f8-2e397ff4af3a'

        ACR_NAME = 'nexusap2026registry'
        ACR_LOGIN_SERVER = 'nexusap2026registry.azurecr.io'
        RESOURCE_GROUP = 'nexus-resource-group'
    }

    stages {

        stage('Start Pipeline') {
            steps {
                echo 'Starting NEXUS CI/CD Pipeline'
            }
        }

        stage('Verify Source Code') {
            steps {
                echo 'Checking NEXUS project files'
                bat 'dir'
            }
        }

        stage('Backend Automated Tests') {
            steps {
                dir('backend') {
                    bat 'python -m venv .jenkins-venv'
                    bat '.jenkins-venv\\Scripts\\python.exe -m pip install -r requirements.txt'
                    bat '.jenkins-venv\\Scripts\\python.exe -m pip install pytest httpx'
                    bat '.jenkins-venv\\Scripts\\python.exe -m pytest tests/ -v'
                }
            }
        }

        stage('Terraform Format') {
            steps {
                dir('infrastructure/terraform') {
                    bat 'terraform fmt -check -recursive'
                }
            }
        }

        stage('Terraform Validate') {
            steps {
                dir('infrastructure/terraform') {
                    bat 'terraform init -backend=false'
                    bat 'terraform validate'
                }
            }
        }

        stage('Verify Docker') {
            steps {
                bat '"%DOCKER_CLI%" version'
            }
        }

        stage('Verify Azure CLI') {
            steps {
                bat '"%AZURE_CLI%" version'
            }
        }

        stage('Azure Login') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'nexus-azure-sp',
                    usernameVariable: 'AZURE_CLIENT_ID',
                    passwordVariable: 'AZURE_CLIENT_SECRET'
                )]) {
                    bat '''
                        @echo off

                        "%AZURE_CLI%" login --service-principal --username="%AZURE_CLIENT_ID%" --password="%AZURE_CLIENT_SECRET%" --tenant="%AZURE_TENANT_ID%" --output none
                        if errorlevel 1 exit /b 1

                        "%AZURE_CLI%" account set --subscription "%AZURE_SUBSCRIPTION_ID%"
                        if errorlevel 1 exit /b 1

                        "%AZURE_CLI%" account show --query name -o tsv
                    '''
                }
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                bat '"%DOCKER_CLI%" build -t %DOCKER_BACKEND_IMAGE%:latest ./backend'
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                bat '"%DOCKER_CLI%" build -t %DOCKER_FRONTEND_IMAGE%:latest ./frontend'
            }
        }

        stage('Push Images to ACR') {
            steps {
                bat '''
                    @echo off

                    for /f "delims=" %%i in ('"%AZURE_CLI%" acr login --name %ACR_NAME% --expose-token --query accessToken -o tsv') do set ACR_TOKEN=%%i

                    if not defined ACR_TOKEN exit /b 1

                    "%DOCKER_CLI%" login %ACR_LOGIN_SERVER% --username 00000000-0000-0000-0000-000000000000 --password "%ACR_TOKEN%"
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" tag %DOCKER_BACKEND_IMAGE%:latest %ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" tag %DOCKER_FRONTEND_IMAGE%:latest %ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" push %ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" push %ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" logout %ACR_LOGIN_SERVER%
                '''
            }
        }

        stage('Deploy to Azure Container Apps') {
            steps {
                bat '''
                    @echo off

                    echo ======================================
                    echo Deploying NEXUS Backend...
                    echo ======================================

                    "%AZURE_CLI%" containerapp update --name nexus-backend --resource-group "%RESOURCE_GROUP%" --image "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" --output none
                    if errorlevel 1 exit /b 1

                    echo Backend deployment command completed.

                    echo ======================================
                    echo Deploying NEXUS Frontend...
                    echo ======================================

                    "%AZURE_CLI%" containerapp update --name nexus-frontend --resource-group "%RESOURCE_GROUP%" --image "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" --output none
                    if errorlevel 1 exit /b 1

                    echo Frontend deployment command completed.

                    echo ======================================
                    echo Verifying Backend Deployment...
                    echo ======================================

                    "%AZURE_CLI%" containerapp show --name nexus-backend --resource-group "%RESOURCE_GROUP%" --query "{name:name,provisioningState:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName,image:properties.template.containers[0].image,fqdn:properties.configuration.ingress.fqdn}" --output json
                    if errorlevel 1 exit /b 1

                    echo ======================================
                    echo Verifying Frontend Deployment...
                    echo ======================================

                    "%AZURE_CLI%" containerapp show --name nexus-frontend --resource-group "%RESOURCE_GROUP%" --query "{name:name,provisioningState:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName,image:properties.template.containers[0].image,fqdn:properties.configuration.ingress.fqdn}" --output json
                    if errorlevel 1 exit /b 1

                    echo ======================================
                    echo Both Container Apps deployment commands completed.
                    echo ======================================
                '''
            }
        }

        stage('Pipeline Completed') {
            steps {
                echo 'NEXUS pipeline completed successfully!'
            }
        }
    }

    post {
        success {
            echo 'NEXUS CI/CD Pipeline: SUCCESS'
        }

        failure {
            echo 'NEXUS CI/CD Pipeline: FAILED'
        }

        always {
            echo 'NEXUS pipeline execution finished.'
        }
    }
}