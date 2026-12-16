variable "resource_group_name" {
  description = "Name of the NEXUS Azure resource group"
  type        = string
  default     = "nexus-resource-group"
}

variable "location" {
  description = "Azure deployment region"
  type        = string
  default     = "Central India"
}

variable "acr_name" {
  description = "Globally unique Azure Container Registry name"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "development"
}