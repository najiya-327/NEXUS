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

        RESOURCE_GROUP = 'nexus-resource-group'
        ACR_NAME = 'nexusap2026registry'
        ACR_LOGIN_SERVER = 'nexusap2026registry.azurecr.io'
    }

    stages {

        stage('Start Pipeline') {
            steps {
                echo '======================================'
                echo 'Starting NEXUS CI/CD Pipeline'
                echo '======================================'
            }
        }

        stage('Verify Source Code') {
            steps {
                echo 'Verifying NEXUS source code...'
                bat '''
                    @echo off
                    dir
                    if not exist backend exit /b 1
                    if not exist frontend exit /b 1
                    if not exist infrastructure\\terraform exit /b 1
                    echo Source code verification completed.
                '''
            }
        }

        stage('Backend Automated Tests') {
            steps {
                echo 'Running NEXUS backend automated tests...'
                bat '''
                    @echo off

                    if not exist .jenkins-venv\\Scripts\\python.exe (
                        python -m venv .jenkins-venv
                    )

                    .jenkins-venv\\Scripts\\python.exe -m pip install -r backend\\requirements.txt
                    if errorlevel 1 exit /b 1

                    .jenkins-venv\\Scripts\\python.exe -m pip install pytest httpx
                    if errorlevel 1 exit /b 1

                    .jenkins-venv\\Scripts\\python.exe -m pytest backend\\tests\\ -v
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Terraform Format') {
            steps {
                echo 'Checking Terraform formatting...'
                dir('infrastructure/terraform') {
                    bat '''
                        terraform fmt -check -recursive
                    '''
                }
            }
        }

        stage('Terraform Validate') {
            steps {
                echo 'Validating Terraform configuration...'
                dir('infrastructure/terraform') {
                    bat '''
                        terraform init -backend=false
                        if errorlevel 1 exit /b 1

                        terraform validate
                        if errorlevel 1 exit /b 1
                    '''
                }
            }
        }

        stage('Verify Docker') {
            steps {
                echo 'Checking Docker availability...'
                bat '''
                    @echo off
                    "%DOCKER_CLI%" --version
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" info
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Verify Azure CLI') {
            steps {
                echo 'Checking Azure CLI...'
                bat '''
                    @echo off
                    call "%AZURE_CLI%" --version
                    if errorlevel 1 exit /b 1
                '''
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

                        call "%AZURE_CLI%" login --service-principal --username="%AZURE_CLIENT_ID%" --password="%AZURE_CLIENT_SECRET%" --tenant="%AZURE_TENANT_ID%" --output none
                        if errorlevel 1 exit /b 1

                        call "%AZURE_CLI%" account set --subscription "%AZURE_SUBSCRIPTION_ID%"
                        if errorlevel 1 exit /b 1

                        call "%AZURE_CLI%" account show --query name -o tsv
                        if errorlevel 1 exit /b 1
                    '''
                }
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                echo 'Building NEXUS backend Docker image...'
                bat '''
                    @echo off

                    "%DOCKER_CLI%" build -t %DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER% ./backend
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" tag %DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER% %DOCKER_BACKEND_IMAGE%:latest
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                echo 'Building NEXUS frontend Docker image...'
                bat '''
                    @echo off

                    "%DOCKER_CLI%" build -t %DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER% ./frontend
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" tag %DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER% %DOCKER_FRONTEND_IMAGE%:latest
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Push Images to ACR') {
            steps {
                echo 'Pushing NEXUS Docker images to Azure Container Registry...'
                bat '''
                    @echo off

                    echo Getting Azure Container Registry access token...

                    for /f "delims=" %%i in ('"%AZURE_CLI%" acr login --name "%ACR_NAME%" --expose-token --query accessToken -o tsv') do set "ACR_TOKEN=%%i"

                    if not defined ACR_TOKEN exit /b 1

                    "%DOCKER_CLI%" login "%ACR_LOGIN_SERVER%" --username 00000000-0000-0000-0000-000000000000 --password "%ACR_TOKEN%"
                    if errorlevel 1 exit /b 1

                    echo Pushing backend image...

                    "%DOCKER_CLI%" tag %DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER% %ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" push %ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    echo Pushing frontend image...

                    "%DOCKER_CLI%" tag %DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER% %ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" push %ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%
                    if errorlevel 1 exit /b 1

                    echo Both Docker images pushed successfully.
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

                    call "%AZURE_CLI%" containerapp update --name nexus-backend --resource-group "%RESOURCE_GROUP%" --image "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" --output none
                    if errorlevel 1 exit /b 1

                    echo Backend deployment command completed.

                    echo ======================================
                    echo Deploying NEXUS Frontend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp update --name nexus-frontend --resource-group "%RESOURCE_GROUP%" --image "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" --output none
                    if errorlevel 1 exit /b 1

                    echo Frontend deployment command completed.

                    echo ======================================
                    echo Verifying Backend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp show --name nexus-backend --resource-group "%RESOURCE_GROUP%" --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" -o json
                    if errorlevel 1 exit /b 1

                    echo ======================================
                    echo Verifying Frontend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp show --name nexus-frontend --resource-group "%RESOURCE_GROUP%" --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" -o json
                    if errorlevel 1 exit /b 1

                    echo Both NEXUS applications deployed successfully.
                '''
            }
        }

        stage('Pipeline Completed') {
            steps {
                echo '======================================'
                echo 'NEXUS CI/CD Pipeline Completed'
                echo '======================================'
            }
        }
    }

    post {
        success {
            echo 'NEXUS CI/CD Pipeline: SUCCESS'
            echo 'Backend and frontend deployment stages completed.'
        }

        failure {
            echo 'NEXUS CI/CD Pipeline: FAILED'
            echo 'Please check the failed stage in the Jenkins console.'
        }

        always {
            echo 'NEXUS Pipeline execution finished.'
        }
    }
}