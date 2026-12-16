pipeline {
    agent any

    environment {
        PROJECT_NAME = 'NEXUS'
        DOCKER_BACKEND_IMAGE = 'nexus-backend'
        DOCKER_FRONTEND_IMAGE = 'nexus-frontend'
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

        stage('Build Backend Docker Image') {
            steps {
                bat 'docker build -t %DOCKER_BACKEND_IMAGE% ./backend'
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                bat 'docker build -t %DOCKER_FRONTEND_IMAGE% ./frontend'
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