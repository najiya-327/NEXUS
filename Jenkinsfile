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
                echo 'Checking NEXUS project structure...'

                bat '''
                    @echo off

                    if not exist backend (
                        echo Backend folder missing
                        exit /b 1
                    )

                    if not exist frontend (
                        echo Frontend folder missing
                        exit /b 1
                    )

                    if not exist infrastructure\\terraform (
                        echo Terraform folder missing
                        exit /b 1
                    )

                    echo NEXUS project structure verified.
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

                    cd backend

                    ..\\.jenkins-venv\\Scripts\\python.exe -m pytest tests\\ -v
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
                        if errorlevel 1 exit /b 1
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
                echo 'Checking Azure CLI availability...'

                bat '''
                    @echo off

                    call "%AZURE_CLI%" --version
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Azure Login') {
            steps {
                echo 'Authenticating with Azure...'

                withCredentials([
                    usernamePassword(
                        credentialsId: 'nexus-azure-sp',
                        usernameVariable: 'AZURE_CLIENT_ID',
                        passwordVariable: 'AZURE_CLIENT_SECRET'
                    )
                ]) {
                    bat '''
                        @echo off

                        call "%AZURE_CLI%" login --service-principal ^
                            --username "%AZURE_CLIENT_ID%" ^
                            --password="%AZURE_CLIENT_SECRET%" ^
                            --tenant "%AZURE_TENANT_ID%"

                        if errorlevel 1 exit /b 1

                        call "%AZURE_CLI%" account set --subscription "%AZURE_SUBSCRIPTION_ID%"
                        if errorlevel 1 exit /b 1

                        echo Azure authentication successful.
                    '''
                }
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                echo 'Building NEXUS backend image...'

                bat '''
                    @echo off

                    "%DOCKER_CLI%" build ^
                        -t "%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" ^
                        -f backend\\Dockerfile backend

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                echo 'Building NEXUS frontend image...'

                bat '''
                    @echo off

                    "%DOCKER_CLI%" build ^
                        -t "%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" ^
                        -f frontend\\Dockerfile frontend

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Push Images to ACR') {
            steps {
                echo 'Logging in to Azure Container Registry...'

                bat '''
                    @echo off

                    call "%AZURE_CLI%" acr login --name "%ACR_NAME%"
                    if errorlevel 1 exit /b 1

                    echo Tagging backend image...

                    "%DOCKER_CLI%" tag ^
                        "%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" ^
                        "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%"

                    if errorlevel 1 exit /b 1

                    echo Tagging frontend image...

                    "%DOCKER_CLI%" tag ^
                        "%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" ^
                        "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%"

                    if errorlevel 1 exit /b 1

                    echo Pushing backend image...

                    "%DOCKER_CLI%" push ^
                        "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%"

                    if errorlevel 1 exit /b 1

                    echo Pushing frontend image...

                    "%DOCKER_CLI%" push ^
                        "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%"

                    if errorlevel 1 exit /b 1

                    echo Both images pushed successfully.
                '''
            }
        }

        stage('Deploy to Azure Container Apps') {
            steps {
                echo 'Deploying NEXUS applications...'

                bat '''
                    @echo off

                    echo ======================================
                    echo Deploying NEXUS Backend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp update ^
                        --name nexus-backend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --image "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" ^
                        --output none

                    if errorlevel 1 exit /b 1

                    echo Backend deployment command completed.

                    echo ======================================
                    echo Deploying NEXUS Frontend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp update ^
                        --name nexus-frontend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --image "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" ^
                        --output none

                    if errorlevel 1 exit /b 1

                    echo Frontend deployment command completed.

                    echo ======================================
                    echo Verifying Backend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp show ^
                        --name nexus-backend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" ^
                        -o json

                    if errorlevel 1 exit /b 1

                    echo ======================================
                    echo Verifying Frontend...
                    echo ======================================

                    call "%AZURE_CLI%" containerapp show ^
                        --name nexus-frontend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" ^
                        -o json

                    if errorlevel 1 exit /b 1

                    echo Both NEXUS deployment commands completed.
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
            echo 'SUCCESS: NEXUS pipeline completed successfully.'
        }

        failure {
            echo 'FAILED: NEXUS pipeline encountered an error.'
        }

        always {
            echo 'NEXUS pipeline execution finished.'
        }
    }
}
