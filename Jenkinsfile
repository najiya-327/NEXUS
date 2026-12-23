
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
                echo 'Starting NEXUS CI/CD Pipeline'
            }
        }

        stage('Verify Source Code') {
            steps {
                bat '''
                    @echo off

                    if not exist backend exit /b 1
                    if not exist frontend exit /b 1
                    if not exist infrastructure\\terraform exit /b 1

                    echo NEXUS project structure verified.
                '''
            }
        }

        stage('Backend Automated Tests') {
            steps {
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
                dir('infrastructure/terraform') {
                    bat 'terraform fmt -check -recursive'
                }
            }
        }

        stage('Terraform Validate') {
            steps {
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
                bat '''
                    "%DOCKER_CLI%" --version
                    if errorlevel 1 exit /b 1

                    "%DOCKER_CLI%" info
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Verify Azure CLI') {
            steps {
                bat '''
                    call "%AZURE_CLI%" --version
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Azure Login') {
            steps {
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
                            --tenant "%AZURE_TENANT_ID%" ^
                            --output none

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
                bat '''
                    "%DOCKER_CLI%" build ^
                        -t "%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" ^
                        -f backend\\Dockerfile backend

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                bat '''
                    "%DOCKER_CLI%" build ^
                        -t "%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" ^
                        -f frontend\\Dockerfile frontend

                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Push Images to ACR') {
            steps {
                bat '''
                    @echo off

                    echo Obtaining ACR access token...

                    for /f "tokens=*" %%i in ('call "%AZURE_CLI%" acr login --name "%ACR_NAME%" --expose-token --query accessToken -o tsv') do set "ACR_TOKEN=%%i"

                    if not defined ACR_TOKEN (
                        echo Failed to obtain ACR token.
                        exit /b 1
                    )

                    echo Logging in to ACR...

                    echo %ACR_TOKEN% | "%DOCKER_CLI%" login "%ACR_LOGIN_SERVER%" ^
                        --username 00000000-0000-0000-0000-000000000000 ^
                        --password-stdin

                    if errorlevel 1 exit /b 1

                    echo Tagging backend image...

                    "%DOCKER_CLI%" tag "%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Tagging frontend image...

                    "%DOCKER_CLI%" tag "%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Pushing backend image...

                    "%DOCKER_CLI%" push "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Pushing frontend image...

                    "%DOCKER_CLI%" push "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%"
                    if errorlevel 1 exit /b 1

                    echo Both images pushed successfully.
                '''
            }
        }

        stage('Deploy to Azure Container Apps') {
            steps {
                bat '''
                    @echo off

                    echo Deploying NEXUS Backend...

                    call "%AZURE_CLI%" containerapp update ^
                        --name nexus-backend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --image "%ACR_LOGIN_SERVER%/%DOCKER_BACKEND_IMAGE%:%BUILD_NUMBER%" ^
                        --output none

                    if errorlevel 1 exit /b 1

                    echo Deploying NEXUS Frontend...

                    call "%AZURE_CLI%" containerapp update ^
                        --name nexus-frontend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --image "%ACR_LOGIN_SERVER%/%DOCKER_FRONTEND_IMAGE%:%BUILD_NUMBER%" ^
                        --output none

                    if errorlevel 1 exit /b 1

                    echo Verifying Backend...

                    call "%AZURE_CLI%" containerapp show ^
                        --name nexus-backend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" ^
                        -o json

                    if errorlevel 1 exit /b 1

                    echo Verifying Frontend...

                    call "%AZURE_CLI%" containerapp show ^
                        --name nexus-frontend ^
                        --resource-group "%RESOURCE_GROUP%" ^
                        --query "{name:name,state:properties.provisioningState,latestRevision:properties.latestRevisionName,readyRevision:properties.latestReadyRevisionName}" ^
                        -o json

                    if errorlevel 1 exit /b 1

                    echo NEXUS deployment commands completed.
                '''
            }
        }

        stage('Pipeline Completed') {
            steps {
                echo 'NEXUS CI/CD Pipeline Completed Successfully.'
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
