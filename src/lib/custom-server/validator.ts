/**
 * Configuration Validator
 *
 * Validates custom server configurations
 */

import { CustomServerConfig } from "@/types/custom-server";

export interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Validate custom server configuration
 */
export function validateConfiguration(
  config: CustomServerConfig
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Validate name
  if (!config.name || config.name.trim().length === 0) {
    errors.push({
      field: "name",
      message: "Server name is required",
      severity: "error",
    });
  } else if (config.name.length > 100) {
    errors.push({
      field: "name",
      message: "Server name must be less than 100 characters",
      severity: "error",
    });
  }

  // Validate description
  if (config.description && config.description.length > 500) {
    warnings.push({
      field: "description",
      message: "Description is quite long (>500 characters)",
      severity: "warning",
    });
  }

  // Validate selected servers
  if (!config.selectedServers || config.selectedServers.length === 0) {
    errors.push({
      field: "selectedServers",
      message: "At least one server must be selected",
      severity: "error",
    });
  } else {
    // Validate each server
    config.selectedServers.forEach((server, index) => {
      if (!server.serverId) {
        errors.push({
          field: `selectedServers[${index}].serverId`,
          message: `Server at index ${index} is missing serverId`,
          severity: "error",
        });
      }

      if (!server.serverName) {
        errors.push({
          field: `selectedServers[${index}].serverName`,
          message: `Server at index ${index} is missing serverName`,
          severity: "error",
        });
      }

      if (!server.tools || server.tools.length === 0) {
        warnings.push({
          field: `selectedServers[${index}].tools`,
          message: `Server "${server.serverName}" has no tools selected`,
          severity: "warning",
        });
      }

      // Validate tools
      server.tools.forEach((tool, toolIndex) => {
        if (!tool.name) {
          errors.push({
            field: `selectedServers[${index}].tools[${toolIndex}].name`,
            message: `Tool at index ${toolIndex} in server "${server.serverName}" is missing name`,
            severity: "error",
          });
        }

        if (!tool.description) {
          warnings.push({
            field: `selectedServers[${index}].tools[${toolIndex}].description`,
            message: `Tool "${tool.name}" in server "${server.serverName}" is missing description`,
            severity: "warning",
          });
        }
      });
    });

    // Check for duplicate tool names across all servers
    const allTools = config.selectedServers.flatMap((s) => s.tools);
    const toolNames = allTools.map((t) => t.name);
    const duplicates = toolNames.filter(
      (name, index) => toolNames.indexOf(name) !== index
    );

    if (duplicates.length > 0) {
      const uniqueDuplicates = [...new Set(duplicates)];
      errors.push({
        field: "tools",
        message: `Duplicate tool names found: ${uniqueDuplicates.join(", ")}`,
        severity: "error",
      });
    }
  }

  // Validate deployment config
  if (!config.deploymentConfig) {
    errors.push({
      field: "deploymentConfig",
      message: "Deployment configuration is required",
      severity: "error",
    });
  } else {
    const { type, port, bridgePort, healthEndpoint, toolsEndpoint } =
      config.deploymentConfig;

    if (!type || !["local", "remote"].includes(type)) {
      errors.push({
        field: "deploymentConfig.type",
        message: 'Deployment type must be "local" or "remote"',
        severity: "error",
      });
    }

    if (!port || port < 1024 || port > 65535) {
      errors.push({
        field: "deploymentConfig.port",
        message: "Port must be between 1024 and 65535",
        severity: "error",
      });
    }

    if (!bridgePort || bridgePort < 1024 || bridgePort > 65535) {
      errors.push({
        field: "deploymentConfig.bridgePort",
        message: "Bridge port must be between 1024 and 65535",
        severity: "error",
      });
    }

    if (port === bridgePort) {
      errors.push({
        field: "deploymentConfig.port",
        message: "Port and bridge port must be different",
        severity: "error",
      });
    }

    if (!healthEndpoint || !healthEndpoint.startsWith("/")) {
      errors.push({
        field: "deploymentConfig.healthEndpoint",
        message: "Health endpoint must start with /",
        severity: "error",
      });
    }

    if (!toolsEndpoint || !toolsEndpoint.startsWith("/")) {
      errors.push({
        field: "deploymentConfig.toolsEndpoint",
        message: "Tools endpoint must start with /",
        severity: "error",
      });
    }

    if (healthEndpoint === toolsEndpoint) {
      errors.push({
        field: "deploymentConfig.healthEndpoint",
        message: "Health endpoint and tools endpoint must be different",
        severity: "error",
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate MCP configuration format
 */
export function validateMcpConfig(mcpConfig: Record<string, unknown>): boolean {
  if (!mcpConfig || typeof mcpConfig !== "object") {
    return false;
  }

  // Check if it has at least one server entry
  const keys = Object.keys(mcpConfig);
  if (keys.length === 0) {
    return false;
  }

  // Validate each server entry
  for (const key of keys) {
    const serverConfig = mcpConfig[key];
    if (typeof serverConfig !== "object" || !serverConfig) {
      return false;
    }

    const config = serverConfig as Record<string, unknown>;

    // Check required fields
    if (!config.command || typeof config.command !== "string") {
      return false;
    }

    if (!config.args || !Array.isArray(config.args)) {
      return false;
    }

    if (!config.type || config.type !== "stdio") {
      return false;
    }
  }

  return true;
}
