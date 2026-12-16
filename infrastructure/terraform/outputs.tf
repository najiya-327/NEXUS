output "resource_group_name" {
  description = "NEXUS Azure Resource Group"
  value       = azurerm_resource_group.nexus.name
}

output "container_registry_name" {
  description = "NEXUS Azure Container Registry"
  value       = azurerm_container_registry.nexus.name
}

output "container_registry_login_server" {
  description = "ACR login server"
  value       = azurerm_container_registry.nexus.login_server
}

output "container_apps_environment_id" {
  description = "Container Apps Environment ID"
  value       = azurerm_container_app_environment.nexus.id
}

output "log_analytics_workspace_id" {
  description = "Log Analytics Workspace ID"
  value       = azurerm_log_analytics_workspace.nexus.id
}