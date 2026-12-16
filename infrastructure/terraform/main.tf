terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# NEXUS Resource Group
resource "azurerm_resource_group" "nexus" {
  name     = var.resource_group_name
  location = var.location

  tags = {
    Project     = "NEXUS"
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# Azure Container Registry
resource "azurerm_container_registry" "nexus" {
  name                = var.acr_name
  resource_group_name = azurerm_resource_group.nexus.name
  location            = azurerm_resource_group.nexus.location
  sku                 = "Basic"
  admin_enabled       = false

  tags = {
    Project = "NEXUS"
  }
}

# Log Analytics Workspace
resource "azurerm_log_analytics_workspace" "nexus" {
  name                = "${var.resource_group_name}-logs"
  location            = azurerm_resource_group.nexus.location
  resource_group_name = azurerm_resource_group.nexus.name
  sku                 = "PerGB2018"
  retention_in_days   = 30

  tags = {
    Project = "NEXUS"
  }
}

# Azure Container Apps Environment
resource "azurerm_container_app_environment" "nexus" {
  name                       = "${var.resource_group_name}-environment"
  location                   = azurerm_resource_group.nexus.location
  resource_group_name        = azurerm_resource_group.nexus.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.nexus.id

  tags = {
    Project = "NEXUS"
  }
}