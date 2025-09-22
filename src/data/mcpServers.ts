export interface MCPServer {
  id: string;
  name: string;
  description: string;
  version: string;
  language: string;
  category: string;
  features: string[];
  tools: Tool[];
  setupInstructions: SetupStep[];
  useCases: string[];
  githubUrl?: string;
  icon: string;
  color: string;
  defaultEndpoint?: string;
  httpEndpoint?: string;
  websocketEndpoint?: string;
  supportsHttp?: boolean;
  supportsWebSocket?: boolean;

  // Hosting configuration
  hostingType?: "local" | "remote" | "both";
  isHosted?: boolean; // Whether the server is currently deployed

  // New dual connection support
  connectionModes?: {
    websocket?: {
      enabled: boolean;
      port: number;
      endpoint: string;
      bridge?: string;
      description: string;
    };
    http?: {
      enabled: boolean;
      port: number;
      baseUrl?: string;
      healthEndpoint?: string;
      toolsEndpoint?: string;
      endpoint?: string;
      description: string;
    };
  };
}

export interface Tool {
  name: string;
  description: string;
  parameters: string[];
  example?: string;
}

export interface SetupStep {
  step: number;
  title: string;
  description: string;
  code?: string;
}

export const mcpServers: MCPServer[] = [
  {
    id: "salesforce-mcp-server",
    name: "Salesforce MCP Server",
    description:
      "Comprehensive MCP server with 59 specialized tools for complete Salesforce ecosystem management - from data operations to advanced DevOps workflows.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Salesforce Management",
    icon: "☁️",
    color: "from-blue-500 to-indigo-600",
    features: [
      "59 specialized Salesforce tools for complete ecosystem management",
      "Core data operations: SOQL/SOSL queries, CRUD, bulk processing",
      "Object & field management with automated permission handling",
      "Apex development: classes, triggers, anonymous execution, debugging",
      "User management: profiles, permission sets, roles, security analysis",
      "Automation: Flows, Process Builder, Workflow Rules, Approval Processes",
      "DevOps workflows: deployments, change sets, package management, scratch orgs",
      "Analytics & reporting: dashboards, forecasting, Einstein Analytics integration",
      "Real-time integration: Platform Events, Streaming API, external callouts",
      "Security & compliance: audit trails, login forensics, territory management",
      "Content management: files, Chatter, Knowledge articles, email templates",
      "Performance monitoring: error tracking, usage analytics, system health",
    ],
    tools: [
      // Core Data & Object Tools
      {
        name: "salesforce_search_objects",
        description:
          "Search for Salesforce objects by name pattern using wildcards",
        parameters: ["searchPattern"],
        example:
          'searchPattern: "Custom*" - finds all custom objects starting with "Custom"',
      },
      {
        name: "salesforce_describe_object",
        description:
          "Get detailed metadata about a Salesforce object including fields, relationships",
        parameters: ["objectName"],
        example:
          'objectName: "Account" - returns all fields, relationships, and object properties',
      },
      {
        name: "salesforce_query_records",
        description:
          "Query records from any Salesforce object using SOQL with relationship support",
        parameters: [
          "objectName",
          "fields",
          "whereClause?",
          "orderBy?",
          "limit?",
        ],
        example:
          'Query Accounts with Contacts: fields: ["Name", "(SELECT FirstName, LastName FROM Contacts)"]',
      },
      {
        name: "salesforce_aggregate_query",
        description:
          "Execute aggregate SOQL queries with GROUP BY, COUNT, SUM, AVG functions",
        parameters: [
          "objectName",
          "selectFields",
          "groupByFields",
          "whereClause?",
          "havingClause?",
          "orderBy?",
          "limit?",
        ],
        example:
          'Count opportunities by stage: selectFields: ["COUNT(Id)", "StageName"], groupByFields: ["StageName"]',
      },
      {
        name: "salesforce_dml_records",
        description:
          "Perform CRUD operations (insert, update, delete, upsert) on Salesforce records",
        parameters: ["operation", "objectName", "records", "externalIdField?"],
        example:
          'Insert new accounts: operation: "insert", records: [{"Name": "Test Corp", "Industry": "Technology"}]',
      },
      {
        name: "salesforce_manage_object",
        description: "Create, update, or delete custom Salesforce objects",
        parameters: [
          "operation",
          "objectName",
          "label?",
          "pluralLabel?",
          "description?",
          "properties?",
        ],
        example:
          'Create custom object: operation: "create", objectName: "CustomProduct__c", label: "Custom Product"',
      },
      {
        name: "salesforce_manage_field",
        description:
          "Create, modify, or delete custom fields on Salesforce objects with auto-permissions",
        parameters: [
          "operation",
          "objectName",
          "fieldName",
          "fieldType?",
          "properties?",
          "grantAccessTo?",
        ],
        example:
          'Create picklist: operation: "create", fieldType: "Picklist", properties: {"values": ["Option1", "Option2"]}',
      },
      {
        name: "salesforce_manage_field_permissions",
        description:
          "Manage field-level security permissions for profiles and permission sets",
        parameters: [
          "operation",
          "objectName",
          "fieldName",
          "profilesOrPermSets",
          "permissions",
        ],
        example:
          'Grant read access: operation: "grant", permissions: {"readable": true, "editable": false}',
      },
      {
        name: "salesforce_search_all",
        description:
          "Perform SOSL searches across multiple Salesforce objects simultaneously",
        parameters: [
          "searchTerm",
          "objectTypes?",
          "fields?",
          "whereClause?",
          "limit?",
        ],
        example:
          'Search for "John" across Contacts and Leads: objectTypes: ["Contact", "Lead"]',
      },

      // Apex Development Tools
      {
        name: "salesforce_read_apex",
        description:
          "Retrieve existing Apex classes with metadata and dependencies",
        parameters: ["operation", "className?", "namespacePrefix?"],
        example:
          'Get specific class: operation: "get_class", className: "AccountTriggerHandler"',
      },
      {
        name: "salesforce_write_apex",
        description: "Create, update, or delete Apex classes with validation",
        parameters: ["operation", "className", "body?", "apiVersion?"],
        example:
          'Create new class: operation: "create", body: "public class MyClass { ... }"',
      },
      {
        name: "salesforce_read_apex_trigger",
        description:
          "Retrieve Apex triggers with their associated objects and events",
        parameters: ["operation", "triggerName?", "sobjectType?"],
        example:
          'Get Account triggers: operation: "list_triggers", sobjectType: "Account"',
      },
      {
        name: "salesforce_write_apex_trigger",
        description:
          "Create, update, or delete Apex triggers with event configuration",
        parameters: [
          "operation",
          "triggerName",
          "sobjectType?",
          "body?",
          "events?",
          "apiVersion?",
        ],
        example:
          'Create trigger: operation: "create", events: ["before insert", "before update"]',
      },
      {
        name: "salesforce_execute_anonymous",
        description:
          "Execute Apex code snippets in anonymous context for testing and data operations",
        parameters: ["apexCode", "logLevel?"],
        example:
          "Run script: apexCode: \"System.debug('Hello World'); List<Account> accts = [SELECT Id FROM Account LIMIT 5];\"",
      },
      {
        name: "salesforce_manage_debug_logs",
        description:
          "Enable, disable, and retrieve debug logs for specific users with detailed analysis",
        parameters: ["operation", "userId?", "logLevel?", "duration?"],
        example:
          'Enable debug: operation: "enable", userId: "005...", logLevel: "DEBUG", duration: 30',
      },

      // User Management & Security Tools
      {
        name: "salesforce_manage_users",
        description:
          "Create, update, deactivate users and reset passwords with profile assignment",
        parameters: [
          "operation",
          "userDetails?",
          "userId?",
          "profileId?",
          "roleId?",
        ],
        example:
          'Create user: operation: "create", userDetails: {"Username": "test@company.com", "Email": "test@company.com"}',
      },
      {
        name: "salesforce_manage_profiles",
        description:
          "Create, modify user profiles and manage object-level permissions",
        parameters: ["operation", "profileName?", "profileId?", "permissions?"],
        example:
          'Create profile: operation: "create", profileName: "Sales Manager", permissions: {"Account": {"create": true}}',
      },
      {
        name: "salesforce_manage_permission_sets",
        description:
          "Create, assign, and manage permission sets for granular access control",
        parameters: [
          "operation",
          "permissionSetName?",
          "userId?",
          "permissions?",
        ],
        example:
          'Assign permission set: operation: "assign", permissionSetName: "Advanced_User", userId: "005..."',
      },
      {
        name: "salesforce_manage_roles",
        description:
          "Create, modify organizational roles and manage role hierarchy",
        parameters: [
          "operation",
          "roleName?",
          "roleId?",
          "parentRoleId?",
          "properties?",
        ],
        example:
          'Create role: operation: "create", roleName: "Regional Manager", parentRoleId: "00E..."',
      },
      {
        name: "salesforce_view_user_permissions",
        description:
          "Analyze effective permissions for users including object and field-level access",
        parameters: [
          "operation",
          "userId?",
          "objectName?",
          "includeFieldAccess?",
        ],
        example:
          'Check user permissions: operation: "analyze_user", userId: "005...", includeFieldAccess: true',
      },

      // Data Management Tools
      {
        name: "salesforce_bulk_operations",
        description:
          "Handle large datasets efficiently using Salesforce Bulk API with batch processing",
        parameters: [
          "operation",
          "objectName",
          "data?",
          "batchSize?",
          "externalIdField?",
        ],
        example:
          'Bulk insert: operation: "bulk_insert", objectName: "Contact", batchSize: 1000',
      },
      {
        name: "salesforce_data_export",
        description:
          "Export Salesforce data in multiple formats (CSV, JSON, Excel) with filtering",
        parameters: [
          "operation",
          "objectName?",
          "fields?",
          "format?",
          "whereClause?",
          "includeRelationships?",
        ],
        example:
          'Export accounts: operation: "export_records", format: "CSV", fields: ["Name", "Industry"]',
      },
      {
        name: "salesforce_data_import",
        description:
          "Import data from CSV/JSON files with validation and error handling",
        parameters: [
          "operation",
          "objectName?",
          "filePath?",
          "format?",
          "mappings?",
          "validateOnly?",
        ],
        example:
          'Import CSV: operation: "import_csv", objectName: "Account", mappings: {"Name": "Company Name"}',
      },
      {
        name: "salesforce_manage_duplicates",
        description:
          "Find, merge, and manage duplicate records with advanced matching rules",
        parameters: [
          "operation",
          "objectName?",
          "matchingRules?",
          "mergeOptions?",
        ],
        example:
          'Find duplicates: operation: "find_duplicates", objectName: "Contact", matchingRules: ["Email", "Phone"]',
      },
      {
        name: "salesforce_data_backup",
        description:
          "Create full or incremental backups with scheduling and restoration capabilities",
        parameters: [
          "operation",
          "backupType?",
          "objects?",
          "scheduleFrequency?",
          "retentionDays?",
        ],
        example:
          'Full backup: operation: "create_backup", backupType: "full", objects: ["Account", "Contact"]',
      },

      // Organization Management Tools
      {
        name: "salesforce_org_limits",
        description:
          "Monitor API usage, storage limits, and organization capacity with alerts",
        parameters: [
          "operation",
          "limitName?",
          "showPercentage?",
          "warningThreshold?",
        ],
        example:
          'Check API limits: operation: "api_limits", showPercentage: true, warningThreshold: 80',
      },
      {
        name: "salesforce_manage_sandboxes",
        description:
          "Create, refresh, and manage sandbox environments for development and testing",
        parameters: [
          "operation",
          "sandboxName?",
          "sandboxType?",
          "sourceId?",
          "autoActivate?",
        ],
        example:
          'Create sandbox: operation: "create", sandboxName: "DevTest", sandboxType: "Developer"',
      },

      // Workflow & Automation Tools
      {
        name: "salesforce_manage_flows",
        description:
          "Create, activate, deactivate, and analyze Salesforce Flows with version control",
        parameters: [
          "operation",
          "flowName?",
          "flowId?",
          "flowDefinition?",
          "activate?",
        ],
        example:
          'Activate flow: operation: "activate", flowName: "Account_Update_Flow"',
      },
      {
        name: "salesforce_manage_workflow_rules",
        description:
          "Create and manage workflow rules with field updates and email alerts",
        parameters: [
          "operation",
          "ruleName?",
          "objectName?",
          "criteria?",
          "actions?",
        ],
        example:
          'Create rule: operation: "create", objectName: "Opportunity", criteria: "ISCHANGED(StageName)"',
      },
      {
        name: "salesforce_manage_process_builder",
        description:
          "Manage Process Builder processes with criteria and action configuration",
        parameters: [
          "operation",
          "processName?",
          "objectName?",
          "criteria?",
          "actions?",
          "isActive?",
        ],
        example:
          'Create process: operation: "create", objectName: "Lead", criteria: "Status = \'New\'"',
      },
      {
        name: "salesforce_manage_approval_processes",
        description:
          "Configure approval processes with steps, criteria, and routing rules",
        parameters: [
          "operation",
          "processName?",
          "objectName?",
          "approvalSteps?",
          "entryConditions?",
        ],
        example: 'List processes: operation: "list", objectName: "Opportunity"',
      },
      {
        name: "salesforce_view_automation_status",
        description:
          "Monitor running processes, failed automation, and performance statistics",
        parameters: [
          "operation",
          "objectName?",
          "processType?",
          "timeFrame?",
          "includeErrors?",
        ],
        example:
          'Check failures: operation: "failed_processes", timeFrame: "last_24_hours", includeErrors: true',
      },

      // Communication & Content Tools
      {
        name: "salesforce_send_emails",
        description:
          "Send individual or mass emails using templates with tracking and delivery confirmation",
        parameters: [
          "operation",
          "templateId?",
          "recipientIds?",
          "subject?",
          "body?",
          "trackOpens?",
        ],
        example:
          'Send template email: operation: "send_template", templateId: "00X...", recipientIds: ["003..."]',
      },
      {
        name: "salesforce_manage_email_templates",
        description:
          "Create, update, and organize email templates with merge fields and attachments",
        parameters: [
          "operation",
          "templateName?",
          "templateId?",
          "templateType?",
          "subject?",
          "body?",
        ],
        example:
          'Create template: operation: "create", templateType: "html", subject: "Welcome {!Contact.FirstName}"',
      },
      {
        name: "salesforce_file_management",
        description:
          "Upload, download, delete, and share files with folder organization and permissions",
        parameters: [
          "operation",
          "fileId?",
          "fileName?",
          "filePath?",
          "folderId?",
          "shareWithIds?",
        ],
        example:
          'Upload file: operation: "upload", fileName: "proposal.pdf", folderId: "00l..."',
      },
      {
        name: "salesforce_chatter_posts",
        description:
          "Create posts, manage feeds, and handle Chatter groups with mentions and hashtags",
        parameters: [
          "operation",
          "postText?",
          "feedId?",
          "groupId?",
          "mentionIds?",
          "attachments?",
        ],
        example:
          'Create post: operation: "create_post", postText: "Project update #milestone", feedId: "0D5..."',
      },
      {
        name: "salesforce_knowledge_articles",
        description:
          "Create, update, publish, and archive knowledge articles with categories and versions",
        parameters: [
          "operation",
          "articleId?",
          "title?",
          "content?",
          "articleType?",
          "publishStatus?",
        ],
        example:
          'Publish article: operation: "publish", articleId: "kA0...", publishStatus: "Online"',
      },

      // Development & DevOps Tools
      {
        name: "salesforce_test_execution",
        description:
          "Run Apex tests, view code coverage, and analyze test results with detailed reporting",
        parameters: [
          "operation",
          "testClasses?",
          "testMethods?",
          "includeCodeCoverage?",
          "suiteName?",
        ],
        example:
          'Run specific tests: operation: "run_tests", testClasses: ["AccountTest", "ContactTest"]',
      },
      {
        name: "salesforce_package_management",
        description:
          "Create, install, and manage packages with dependencies and version control",
        parameters: [
          "operation",
          "packageName?",
          "packageId?",
          "version?",
          "installOptions?",
        ],
        example:
          'Install package: operation: "install", packageId: "04t...", installOptions: {"upgradeType": "DeprecateOnly"}',
      },
      {
        name: "salesforce_static_analysis",
        description:
          "Perform code quality checks on Apex classes and triggers with rule configuration",
        parameters: [
          "operation",
          "targetFiles?",
          "ruleSet?",
          "outputFormat?",
          "severityLevel?",
        ],
        example:
          'Analyze code: operation: "analyze", targetFiles: ["AccountHandler.cls"], ruleSet: "security"',
      },
      {
        name: "salesforce_scratch_orgs",
        description:
          "Create, delete, and manage scratch orgs for development with feature configuration",
        parameters: [
          "operation",
          "configFile?",
          "alias?",
          "durationDays?",
          "features?",
        ],
        example:
          'Create scratch org: operation: "create", alias: "feature-dev", durationDays: 7',
      },
      {
        name: "salesforce_deployment_status",
        description:
          "Monitor deployment operations with validation, rollback, and progress tracking",
        parameters: [
          "operation",
          "deploymentId?",
          "validateOnly?",
          "rollbackOnError?",
          "includeDetails?",
        ],
        example:
          'Check deployment: operation: "check_status", deploymentId: "0Af...", includeDetails: true',
      },
      {
        name: "salesforce_change_sets",
        description:
          "Create, deploy, and validate change sets for configuration deployment between orgs",
        parameters: [
          "operation",
          "changeSetName?",
          "components?",
          "targetOrg?",
          "deploymentOptions?",
        ],
        example:
          'Create changeset: operation: "create", changeSetName: "Q1_Updates", components: [{"type": "ApexClass", "name": "MyClass"}]',
      },

      // Security & Integration Tools
      {
        name: "salesforce_connected_apps",
        description:
          "Manage OAuth configurations and security settings for connected applications",
        parameters: [
          "operation",
          "appName?",
          "appId?",
          "oauthConfig?",
          "ipRanges?",
        ],
        example:
          'Create app: operation: "create", appName: "Mobile App", oauthConfig: {"scopes": ["full", "refresh_token"]}',
      },
      {
        name: "salesforce_audit_trail",
        description:
          "Access setup changes, login history, and data modification logs with filtering",
        parameters: [
          "operation",
          "startDate?",
          "endDate?",
          "userId?",
          "action?",
          "objectType?",
        ],
        example:
          'Get setup changes: operation: "setup_audit", startDate: "2023-01-01", action: "FieldCreate"',
      },
      {
        name: "salesforce_login_forensics",
        description:
          "Analyze login patterns, detect security anomalies, and monitor authentication events",
        parameters: [
          "operation",
          "userId?",
          "timeFrame?",
          "includeFailures?",
          "analyzePatterns?",
        ],
        example:
          'Analyze logins: operation: "analyze_patterns", timeFrame: "last_week", includeFailures: true',
      },

      // Analytics & Reporting Tools
      {
        name: "salesforce_analytics_queries",
        description:
          "Execute advanced analytical queries using Einstein Analytics with dataset integration",
        parameters: [
          "operation",
          "query?",
          "datasetId?",
          "measures?",
          "dimensions?",
          "filters?",
        ],
        example:
          'Run analytics: operation: "execute_saql", query: "q = load "Opportunities"; q = group q by \'Stage\';"',
      },
      {
        name: "salesforce_usage_analytics",
        description:
          "Analyze user adoption, feature utilization, and system performance metrics",
        parameters: [
          "operation",
          "metricType?",
          "timeFrame?",
          "userIds?",
          "includeDetails?",
        ],
        example:
          'User adoption: operation: "user_adoption", timeFrame: "last_month", includeDetails: true',
      },
      {
        name: "salesforce_manage_reports",
        description:
          "Create, modify, and execute reports with filters, grouping, and scheduling",
        parameters: [
          "operation",
          "reportName?",
          "reportId?",
          "reportType?",
          "filters?",
          "schedule?",
        ],
        example:
          'Create report: operation: "create", reportName: "Monthly Sales", reportType: "Opportunity"',
      },
      {
        name: "salesforce_manage_dashboards",
        description:
          "Build and manage dashboards with components, filters, and real-time data",
        parameters: [
          "operation",
          "dashboardName?",
          "dashboardId?",
          "components?",
          "filters?",
          "refreshFrequency?",
        ],
        example:
          'Create dashboard: operation: "create", dashboardName: "Sales Overview", components: [{"type": "chart", "reportId": "00O..."}]',
      },
      {
        name: "salesforce_forecasting",
        description:
          "Manage sales forecasts, territory planning, and predictive analytics",
        parameters: [
          "operation",
          "forecastType?",
          "period?",
          "territoryId?",
          "includeHierarchy?",
        ],
        example:
          'Get forecast: operation: "get_forecast", forecastType: "Opportunity", period: "2023-Q4"',
      },
      {
        name: "salesforce_price_books",
        description:
          "Create and manage standard and custom price books with product pricing optimization",
        parameters: [
          "operation",
          "priceBookName?",
          "priceBookId?",
          "products?",
          "isStandard?",
        ],
        example:
          'Create pricebook: operation: "create", priceBookName: "Enterprise Pricing", isStandard: false',
      },

      // Integration & External System Tools
      {
        name: "salesforce_rest_callouts",
        description:
          "Manage REST API integrations with external systems, test endpoints, and handle responses",
        parameters: [
          "operation",
          "endpoint?",
          "method?",
          "headers?",
          "body?",
          "namedCredential?",
        ],
        example:
          'Test API: operation: "test_endpoint", endpoint: "https://api.example.com/data", method: "GET"',
      },
      {
        name: "salesforce_soap_callouts",
        description:
          "Handle SOAP web service integrations with WSDL parsing and request building",
        parameters: [
          "operation",
          "wsdlUrl?",
          "serviceMethod?",
          "parameters?",
          "namedCredential?",
        ],
        example:
          'Call SOAP service: operation: "call_service", serviceMethod: "GetCustomerData", parameters: {"customerId": "12345"}',
      },
      {
        name: "salesforce_platform_events",
        description:
          "Publish and manage platform events for real-time integration with event bus monitoring",
        parameters: [
          "operation",
          "eventType?",
          "eventData?",
          "channel?",
          "replayId?",
        ],
        example:
          'Publish event: operation: "publish_event", eventType: "Order_Created__e", eventData: {"OrderId": "801..."}',
      },
      {
        name: "salesforce_streaming_api",
        description:
          "Set up real-time data integration through PushTopics and Change Data Capture",
        parameters: [
          "operation",
          "pushTopicName?",
          "query?",
          "eventType?",
          "channelName?",
        ],
        example:
          'Create pushtopic: operation: "create_pushtopic", pushTopicName: "AccountUpdates", query: "SELECT Id, Name FROM Account"',
      },
      {
        name: "salesforce_heroku_connect",
        description:
          "Configure bi-directional data synchronization between Salesforce and PostgreSQL",
        parameters: [
          "operation",
          "connectionName?",
          "mappings?",
          "syncDirection?",
          "frequency?",
        ],
        example:
          'Create sync: operation: "create_mapping", syncDirection: "bidirectional", mappings: [{"sfObject": "Account", "pgTable": "accounts"}]',
      },

      // Monitoring & Performance Tools
      {
        name: "salesforce_performance_monitoring",
        description:
          "Monitor system performance, API usage patterns, and identify bottlenecks",
        parameters: [
          "operation",
          "metricType?",
          "timeFrame?",
          "includeDetails?",
          "thresholds?",
        ],
        example:
          'Check performance: operation: "system_health", timeFrame: "last_hour", includeDetails: true',
      },
      {
        name: "salesforce_error_monitoring",
        description:
          "Track and analyze errors, exceptions, and system issues with trend analysis",
        parameters: [
          "operation",
          "errorType?",
          "timeFrame?",
          "severity?",
          "includeStackTrace?",
        ],
        example:
          'Get recent errors: operation: "recent_errors", timeFrame: "last_24_hours", severity: "high"',
      },

      // Business Process Tools
      {
        name: "salesforce_territory_management",
        description:
          "Manage territory assignments, rules, and user access with hierarchy support",
        parameters: [
          "operation",
          "territoryName?",
          "territoryId?",
          "assignmentRules?",
          "userIds?",
        ],
        example:
          'Create territory: operation: "create", territoryName: "West Coast Sales", assignmentRules: [{"field": "BillingState", "value": "CA,OR,WA"}]',
      },
      {
        name: "salesforce_case_escalation",
        description:
          "Configure case escalation rules, manage SLA compliance, and automate routing",
        parameters: [
          "operation",
          "escalationRule?",
          "caseId?",
          "escalationLevel?",
          "notifyUsers?",
        ],
        example:
          'Create rule: operation: "create_rule", escalationRule: {"criteria": "Priority = \'High\'", "escalateAfterHours": 4}',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Clone Repository",
        description: "Clone the Salesforce MCP server repository",
        code: "git clone https://github.com/kirtijha/salesforce-mcp-server.git\ncd salesforce-mcp-server",
      },
      {
        step: 2,
        title: "Install Dependencies",
        description: "Install required npm packages",
        code: "npm install",
      },
      {
        step: 3,
        title: "Build the Server",
        description: "Compile TypeScript and build the distribution files",
        code: "npm run build",
      },
      {
        step: 4,
        title: "Configure Environment Variables",
        description:
          "Set up your Salesforce credentials and connection details",
        code: 'export SALESFORCE_CONNECTION_TYPE="User_Password"\nexport SALESFORCE_USERNAME="your_username@company.com"\nexport SALESFORCE_PASSWORD="your_password"\nexport SALESFORCE_TOKEN="your_security_token"\nexport SALESFORCE_INSTANCE_URL="https://your-domain.salesforce.com"',
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Local Setup",
        description:
          "Add the server to your Claude Desktop mcp.json configuration",
        code: `{
  "servers": {
    "salesforce": {
      "command": "node",
      "args": ["/path/to/salesforce-mcp-server/dist/index.js"],
      "env": {
        "SALESFORCE_CONNECTION_TYPE": "User_Password",
        "SALESFORCE_USERNAME": "your_username@company.com",
        "SALESFORCE_PASSWORD": "your_password",
        "SALESFORCE_TOKEN": "your_security_token",
        "SALESFORCE_INSTANCE_URL": "https://your-domain.salesforce.com"
      },
      "type": "stdio"
    }
  }
}`,
      },
      {
        step: 6,
        title: "Claude Desktop Configuration - HTTP Server",
        description: "Alternative HTTP configuration for production use",
        code: `{
  "servers": {
    "salesforce-http": {
      "url": "http://localhost:3000/mcp",
      "headers": {
        "Authorization": "Bearer default-key"
      },
      "type": "http"
    }
  }
}`,
      },
      {
        step: 7,
        title: "Test Connection",
        description: "Verify the server is working with a simple query",
        code: "Test with: salesforce_query_records to fetch sample data",
      },
    ],
    useCases: [
      "Enterprise data migration and synchronization across systems",
      "Automated user provisioning and security management at scale",
      "Custom object and field creation with permission automation",
      "Apex development lifecycle: coding, testing, deployment, debugging",
      "Bulk data operations: imports, exports, cleansing, deduplication",
      "DevOps automation: CI/CD pipelines, change set management, deployments",
      "Real-time integration: event-driven architecture, external API connectivity",
      "Analytics automation: report generation, dashboard creation, forecasting",
      "Security compliance: audit trail analysis, permission reviews, territory management",
      "Content management: document workflows, Knowledge base automation, email campaigns",
      "Performance optimization: error monitoring, usage analytics, system health checks",
      "Business process automation: approval workflows, case escalation, lead management",
    ],
    githubUrl: "https://github.com/kirtijha/salesforce-mcp-server",
    defaultEndpoint: "ws://localhost:3001",
    httpEndpoint: "http://localhost:3000",
    websocketEndpoint: "ws://localhost:3001",
    supportsHttp: true,
    supportsWebSocket: true,
    hostingType: "both",
    isHosted: true,
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3001,
        endpoint: "ws://localhost:3001",
        bridge: "mcp-bridge.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3000,
        endpoint: "http://localhost:3000",
        description: "Direct HTTP API connection (recommended for production)",
      },
    },
  },
  {
    id: "salesforce-admin-mcp-server",
    name: "Salesforce Admin MCP Server",
    description:
      "Specialized MCP server with 16 administrative tools for Salesforce system administration, user management, and security operations.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Salesforce Administration",
    icon: "🔧",
    color: "from-red-500 to-pink-600",
    features: [
      "16 specialized administrative tools for complete system management",
      "User management: profiles, permission sets, roles, security analysis",
      "Object & field management with automated permission handling",
      "Security & compliance: connected apps, territory management, approval processes",
      "Advanced security: login forensics, audit trails, permission analysis",
      "System monitoring: org limits, performance tracking, system health",
      "Automated permission management with best practices enforcement",
      "Comprehensive audit trails and compliance reporting",
    ],
    tools: [
      // User Management Tools
      {
        name: "salesforce_manage_users",
        description:
          "Create, update, deactivate users and reset passwords with profile assignments",
        parameters: [
          "operation",
          "userId?",
          "userData?",
          "profileId?",
          "resetPassword?",
        ],
        example:
          'Create user: operation: "create", userData: {"Username": "new.user@company.com", "Email": "new.user@company.com"}',
      },
      {
        name: "salesforce_manage_profiles",
        description:
          "Create and modify user profiles with object and field-level permissions",
        parameters: [
          "operation",
          "profileName?",
          "profileId?",
          "permissions?",
          "cloneFrom?",
        ],
        example:
          'Create profile: operation: "create", profileName: "Custom Sales Profile", cloneFrom: "Standard User"',
      },
      {
        name: "salesforce_manage_permission_sets",
        description:
          "Create, assign, and manage permission sets for granular access control",
        parameters: [
          "operation",
          "permissionSetName?",
          "userId?",
          "permissions?",
          "description?",
        ],
        example:
          'Assign permission set: operation: "assign", permissionSetName: "Marketing Tools", userId: "005..."',
      },
      {
        name: "salesforce_manage_roles",
        description:
          "Create and manage user roles within organizational hierarchy",
        parameters: [
          "operation",
          "roleName?",
          "roleId?",
          "parentRoleId?",
          "description?",
        ],
        example:
          'Create role: operation: "create", roleName: "Regional Sales Manager", parentRoleId: "00E..."',
      },
      {
        name: "salesforce_view_user_permissions",
        description:
          "Analyze effective permissions for users including object and field-level access",
        parameters: [
          "operation",
          "userId?",
          "objectName?",
          "permissionType?",
          "includeInherited?",
        ],
        example:
          'Check permissions: operation: "effective_permissions", userId: "005...", objectName: "Account"',
      },

      // Object & Field Management Tools
      {
        name: "salesforce_manage_field",
        description:
          "Create, modify, or delete custom fields with auto-permission grants to System Administrator",
        parameters: [
          "operation",
          "objectName",
          "fieldName",
          "fieldType?",
          "properties?",
          "grantAccessTo?",
        ],
        example:
          'Create field: operation: "create", objectName: "Account", fieldName: "Priority__c", fieldType: "Picklist"',
      },
      {
        name: "salesforce_manage_object",
        description:
          "Create, update, or delete custom Salesforce objects with proper naming and labeling",
        parameters: [
          "operation",
          "objectName",
          "label?",
          "pluralLabel?",
          "description?",
          "properties?",
        ],
        example:
          'Create object: operation: "create", objectName: "CustomProduct__c", label: "Custom Product"',
      },
      {
        name: "salesforce_manage_field_permissions",
        description:
          "Configure field-level security permissions for profiles and permission sets",
        parameters: [
          "operation",
          "objectName",
          "fieldName",
          "permissionType",
          "profilesOrPermSets?",
        ],
        example:
          'Grant access: operation: "grant", objectName: "Account", fieldName: "Revenue__c", permissionType: "read"',
      },

      // Security & Compliance Tools
      {
        name: "salesforce_connected_apps",
        description:
          "Manage OAuth applications, security policies, and API access with comprehensive settings",
        parameters: [
          "operation",
          "appName?",
          "callbackUrl?",
          "scopes?",
          "policies?",
          "ipRanges?",
        ],
        example:
          'Create app: operation: "create", appName: "Integration App", scopes: ["api", "refresh_token"]',
      },
      {
        name: "salesforce_territory_management",
        description:
          "Configure territory assignments, rules, and user access with comprehensive hierarchy support",
        parameters: [
          "operation",
          "territoryName?",
          "territoryId?",
          "assignmentRules?",
          "userIds?",
        ],
        example:
          'Create territory: operation: "create", territoryName: "West Coast", assignmentRules: [{"field": "BillingState"}]',
      },
      {
        name: "salesforce_manage_approval_processes",
        description:
          "Create, configure, and manage approval processes with automated workflow routing",
        parameters: [
          "operation",
          "processName?",
          "objectName?",
          "criteria?",
          "approvers?",
          "actions?",
        ],
        example:
          'Create process: operation: "create", processName: "Expense Approval", objectName: "Expense__c"',
      },
      {
        name: "salesforce_login_forensics",
        description:
          "Analyze login patterns, detect security threats, and investigate suspicious authentication activities",
        parameters: [
          "operation",
          "userId?",
          "timeFrame?",
          "ipAddress?",
          "suspiciousActivity?",
          "riskThreshold?",
        ],
        example:
          'Analyze patterns: operation: "analyze_patterns", timeFrame: "last_week", riskThreshold: "medium"',
      },

      // Monitoring & Analytics Tools
      {
        name: "salesforce_org_limits",
        description:
          "Monitor organization limits, API usage, storage consumption, and capacity planning",
        parameters: [
          "operation",
          "limitType?",
          "warningThreshold?",
          "showPercentage?",
        ],
        example:
          'Check limits: operation: "all_limits", warningThreshold: 80, showPercentage: true',
      },
      {
        name: "salesforce_audit_trail",
        description:
          "Access comprehensive audit logs, track changes, and generate compliance reports",
        parameters: [
          "operation",
          "startDate?",
          "endDate?",
          "userId?",
          "action?",
          "objectType?",
        ],
        example:
          'Get audit trail: operation: "get_logs", startDate: "2024-01-01", action: "delete"',
      },
      {
        name: "salesforce_performance_monitoring",
        description:
          "Monitor system performance, track API usage patterns, and identify performance bottlenecks",
        parameters: [
          "operation",
          "metricType?",
          "timeFrame?",
          "includeDetails?",
          "thresholds?",
        ],
        example:
          'Check performance: operation: "system_health", timeFrame: "last_hour", includeDetails: true',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install Dependencies",
        description: "Clone the repository and install required packages",
        code: "git clone https://github.com/kirtijha/salesforce-admin-mcp-server.git\ncd salesforce-admin-mcp-server\nnpm install",
      },
      {
        step: 2,
        title: "Configure Salesforce Connection",
        description:
          "Set up your Salesforce credentials in environment variables",
        code: "cp .env.example .env\n# Edit .env with your Salesforce credentials:\nSALESFORCE_USERNAME=your_username\nSALESFORCE_PASSWORD=your_password_with_security_token\nSALESFORCE_LOGIN_URL=https://login.salesforce.com  # or test.salesforce.com for sandbox",
      },
      {
        step: 3,
        title: "Build and Start Server",
        description: "Compile TypeScript and start the MCP server",
        code: "npm run build\nnpm start",
      },
      {
        step: 4,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "mcpServers": {
    "salesforce-admin-mcp-server": {
      "command": "node",
      "args": ["path/to/salesforce-admin-mcp-server/dist/index.js"],
      "env": {
        "SALESFORCE_USERNAME": "your_username",
        "SALESFORCE_PASSWORD": "your_password_with_security_token",
        "SALESFORCE_LOGIN_URL": "https://login.salesforce.com"
      }
    }
  }
}`,
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - HTTP Server",
        description:
          "Configure Claude Desktop for HTTP API access (recommended)",
        code: `{
  "servers": {
    "salesforce-admin": {
      "url": "http://localhost:3004/mcp",
      "headers": {
        "Authorization": "Bearer admin-server-key"
      },
      "type": "http"
    }
  }
}`,
      },
    ],
    useCases: [
      "System administration and user lifecycle management",
      "Security compliance and permission auditing",
      "Custom object and field deployment with proper permissions",
      "Territory and role hierarchy management",
      "Login security analysis and threat detection",
      "Approval process configuration and workflow automation",
      "Organization limit monitoring and capacity planning",
      "Comprehensive audit trail analysis for compliance reporting",
      "Connected app management for integration security",
      "Performance monitoring and system health tracking",
    ],
    githubUrl: "https://github.com/kirtijha/salesforce-admin-mcp-server",
    defaultEndpoint: "ws://localhost:3002",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3005,
        endpoint: "ws://localhost:3005",
        bridge: "mcp-bridge-admin.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3004,
        endpoint: "http://localhost:3004",
        description: "Direct HTTP API connection (recommended for production)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "salesforce-devops-mcp-server",
    name: "Salesforce DevOps MCP Server",
    description:
      "Specialized MCP server with 10 deployment and environment management tools for Salesforce DevOps workflows and CI/CD automation.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Salesforce DevOps",
    icon: "🚀",
    color: "from-blue-500 to-cyan-600",
    features: [
      "10 specialized DevOps tools for deployment and environment management",
      "Change management: change sets, package management, deployment validation",
      "Environment management: scratch orgs, sandboxes, environment comparison",
      "Code quality: static analysis, test execution, code coverage tracking",
      "Monitoring & debugging: debug logs, error tracking, usage analytics",
      "CI/CD automation with comprehensive deployment pipelines",
      "Metadata deployment with rollback capabilities",
      "Automated testing and quality gate enforcement",
    ],
    tools: [
      // Deployment & Change Management Tools
      {
        name: "salesforce_change_sets",
        description:
          "Create, deploy, and manage change sets for metadata deployment between environments",
        parameters: [
          "operation",
          "changeSetName?",
          "components?",
          "targetOrg?",
          "deploymentOptions?",
        ],
        example:
          'Create changeset: operation: "create", changeSetName: "Sprint23_Release", components: [{"type": "ApexClass", "name": "MyClass"}]',
      },
      {
        name: "salesforce_package_management",
        description:
          "Manage packages, create package versions, and handle package installations",
        parameters: [
          "operation",
          "packageName?",
          "packageId?",
          "versionNumber?",
          "installationKey?",
        ],
        example:
          'Create package: operation: "create", packageName: "Core Utils", versionNumber: "1.0.0"',
      },
      {
        name: "salesforce_deployment_status",
        description:
          "Monitor deployment progress, validate deployments, and manage rollbacks",
        parameters: [
          "operation",
          "deploymentId?",
          "includeDetails?",
          "validationOnly?",
          "rollbackId?",
        ],
        example:
          'Check status: operation: "check_status", deploymentId: "0Af...", includeDetails: true',
      },

      // Environment Management Tools
      {
        name: "salesforce_scratch_orgs",
        description:
          "Create, configure, and manage scratch orgs for development and testing",
        parameters: [
          "operation",
          "orgName?",
          "definitionFile?",
          "duration?",
          "features?",
          "settings?",
        ],
        example:
          'Create scratch org: operation: "create", orgName: "feature-branch", definitionFile: "config/project-scratch-def.json"',
      },
      {
        name: "salesforce_manage_sandboxes",
        description:
          "Create, refresh, and manage sandbox environments with template support",
        parameters: [
          "operation",
          "sandboxName?",
          "sandboxType?",
          "templateId?",
          "autoActivate?",
        ],
        example:
          'Create sandbox: operation: "create", sandboxName: "UAT_Environment", sandboxType: "Partial"',
      },

      // Testing & Quality Assurance Tools
      {
        name: "salesforce_static_analysis",
        description:
          "Perform static code analysis, security scans, and code quality checks",
        parameters: [
          "operation",
          "targetPath?",
          "ruleSet?",
          "outputFormat?",
          "severity?",
        ],
        example:
          'Run analysis: operation: "scan_apex", targetPath: "force-app/main", ruleSet: "security"',
      },
      {
        name: "salesforce_test_execution",
        description:
          "Execute Apex tests, track code coverage, and generate test reports",
        parameters: [
          "operation",
          "testClasses?",
          "testSuite?",
          "testLevel?",
          "coverageThreshold?",
        ],
        example:
          'Run tests: operation: "run_tests", testLevel: "RunLocalTests", coverageThreshold: 75',
      },

      // Monitoring & Debugging Tools
      {
        name: "salesforce_manage_debug_logs",
        description:
          "Configure debug logging, collect logs, and analyze execution traces",
        parameters: [
          "operation",
          "userId?",
          "logLevel?",
          "duration?",
          "logType?",
          "filterCriteria?",
        ],
        example:
          'Enable logging: operation: "enable", userId: "005...", logLevel: "Debug", duration: 60',
      },
      {
        name: "salesforce_error_monitoring",
        description:
          "Track deployment errors, analyze failure patterns, and generate error reports",
        parameters: [
          "operation",
          "errorType?",
          "timeFrame?",
          "severity?",
          "component?",
          "includeStackTrace?",
        ],
        example:
          'Get errors: operation: "recent_errors", timeFrame: "last_deployment", severity: "high"',
      },
      {
        name: "salesforce_usage_analytics",
        description:
          "Analyze deployment frequency, success rates, and DevOps metrics",
        parameters: [
          "operation",
          "metricType?",
          "timeFrame?",
          "teamId?",
          "includeComparison?",
        ],
        example:
          'Get metrics: operation: "deployment_metrics", timeFrame: "last_quarter", includeComparison: true',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install Dependencies",
        description: "Clone the repository and install required packages",
        code: "git clone https://github.com/kirtijha/salesforce-devops-mcp-server.git\ncd salesforce-devops-mcp-server\nnpm install",
      },
      {
        step: 2,
        title: "Configure Salesforce Connection",
        description: "Set up your Salesforce credentials and org information",
        code: "cp .env.example .env\n# Edit .env with your Salesforce credentials:\nSALESFORCE_USERNAME=your_username\nSALESFORCE_PASSWORD=your_password_with_security_token\nSALESFORCE_LOGIN_URL=https://login.salesforce.com",
      },
      {
        step: 3,
        title: "Build and Start Server",
        description: "Compile TypeScript and start the MCP server",
        code: "npm run build\nnpm start",
      },
      {
        step: 4,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "mcpServers": {
    "salesforce-devops-mcp-server": {
      "command": "node",
      "args": ["path/to/salesforce-devops-mcp-server/dist/index.js"],
      "env": {
        "SALESFORCE_USERNAME": "your_username",
        "SALESFORCE_PASSWORD": "your_password_with_security_token",
        "SALESFORCE_LOGIN_URL": "https://login.salesforce.com"
      }
    }
  }
}`,
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "salesforce-devops-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3003"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "CI/CD pipeline automation for Salesforce deployments",
      "Change set management and metadata deployment",
      "Package development and release management",
      "Scratch org provisioning for feature development",
      "Sandbox environment management and refreshing",
      "Automated testing and code coverage validation",
      "Static code analysis and security scanning",
      "Deployment monitoring and rollback management",
      "DevOps metrics tracking and performance analysis",
      "Debug log management and error investigation",
    ],
    githubUrl: "https://github.com/kirtijha/salesforce-devops-mcp-server",
    defaultEndpoint: "ws://localhost:3006",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3006,
        endpoint: "ws://localhost:3006",
        bridge: "mcp-bridge-devops.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3003,
        baseUrl: "http://localhost:3003",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "salesforce-developer-mcp-server",
    name: "Salesforce Developer MCP Server",
    description:
      "Specialized MCP server with 10 development tools for Apex coding, integration, and API development workflows.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Salesforce Development",
    icon: "💻",
    color: "from-purple-500 to-indigo-600",
    features: [
      "10 specialized development tools for Apex and integration development",
      "Apex development: read/write classes and triggers with intelligent assistance",
      "Anonymous execution: test code snippets and debug logic interactively",
      "Real-time integration: Platform Events, Streaming API, Change Data Capture",
      "External integration: REST/SOAP callouts with comprehensive testing",
      "Heroku Connect: bi-directional data synchronization setup",
      "Code management with version control integration",
      "Advanced debugging and execution tracing",
    ],
    tools: [
      // Apex Development Tools
      {
        name: "salesforce_read_apex",
        description:
          "Retrieve and analyze Apex classes with metadata and dependencies",
        parameters: [
          "operation",
          "className?",
          "includeMetadata?",
          "searchPattern?",
        ],
        example:
          'Get class: operation: "get_class", className: "AccountController", includeMetadata: true',
      },
      {
        name: "salesforce_write_apex",
        description:
          "Create and update Apex classes with validation and deployment",
        parameters: [
          "operation",
          "className",
          "classBody?",
          "apiVersion?",
          "deployImmediately?",
        ],
        example:
          'Create class: operation: "create", className: "NewController", classBody: "public class NewController { }"',
      },
      {
        name: "salesforce_read_apex_trigger",
        description:
          "Retrieve and analyze Apex triggers with associated object information",
        parameters: [
          "operation",
          "triggerName?",
          "objectName?",
          "includeMetadata?",
        ],
        example:
          'Get trigger: operation: "get_trigger", triggerName: "AccountTrigger", includeMetadata: true',
      },
      {
        name: "salesforce_write_apex_trigger",
        description: "Create and update Apex triggers with event configuration",
        parameters: [
          "operation",
          "triggerName",
          "objectName",
          "triggerBody?",
          "events?",
          "isActive?",
        ],
        example:
          'Create trigger: operation: "create", triggerName: "ContactTrigger", objectName: "Contact", events: ["before insert"]',
      },
      {
        name: "salesforce_execute_anonymous",
        description:
          "Execute anonymous Apex code for testing and debugging with detailed results",
        parameters: ["operation", "apexCode", "logLevel?", "includeDebugInfo?"],
        example:
          'Execute code: operation: "execute", apexCode: "System.debug(\'Hello World\');", logLevel: "DEBUG"',
      },

      // Integration & API Tools
      {
        name: "salesforce_streaming_api",
        description:
          "Configure real-time data streaming with PushTopics and Change Data Capture",
        parameters: [
          "operation",
          "pushTopicName?",
          "query?",
          "eventType?",
          "channelName?",
        ],
        example:
          'Create pushtopic: operation: "create_pushtopic", pushTopicName: "AccountUpdates", query: "SELECT Id, Name FROM Account"',
      },
      {
        name: "salesforce_platform_events",
        description:
          "Publish and manage platform events for real-time integration with comprehensive monitoring",
        parameters: [
          "operation",
          "eventType?",
          "eventData?",
          "channel?",
          "replayId?",
          "batchSize?",
        ],
        example:
          'Publish event: operation: "publish_event", eventType: "Order_Created__e", eventData: {"OrderId": "801..."}',
      },
      {
        name: "salesforce_rest_callouts",
        description:
          "Test and manage REST API callouts with authentication and error handling",
        parameters: [
          "operation",
          "endpoint?",
          "method?",
          "headers?",
          "body?",
          "timeout?",
        ],
        example:
          'Test callout: operation: "test_callout", endpoint: "https://api.example.com/data", method: "GET"',
      },
      {
        name: "salesforce_soap_callouts",
        description:
          "Configure and test SOAP web service integrations with WSDL parsing",
        parameters: [
          "operation",
          "wsdlUrl?",
          "serviceName?",
          "operationName?",
          "soapBody?",
        ],
        example:
          'Test SOAP: operation: "test_service", wsdlUrl: "https://service.example.com?wsdl", operationName: "getData"',
      },
      {
        name: "salesforce_heroku_connect",
        description:
          "Configure bi-directional data synchronization between Salesforce and PostgreSQL",
        parameters: [
          "operation",
          "connectionName?",
          "mappings?",
          "syncDirection?",
          "frequency?",
        ],
        example:
          'Create sync: operation: "create_mapping", syncDirection: "bidirectional", mappings: [{"sfObject": "Account"}]',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install Dependencies",
        description: "Clone the repository and install required packages",
        code: "git clone https://github.com/kirtijha/salesforce-developer-mcp-server.git\ncd salesforce-developer-mcp-server\nnpm install",
      },
      {
        step: 2,
        title: "Configure Salesforce Connection",
        description:
          "Set up your Salesforce credentials for development access",
        code: "cp .env.example .env\n# Edit .env with your Salesforce credentials:\nSALESFORCE_USERNAME=your_username\nSALESFORCE_PASSWORD=your_password_with_security_token\nSALESFORCE_LOGIN_URL=https://login.salesforce.com",
      },
      {
        step: 3,
        title: "Build and Start Server",
        description: "Compile TypeScript and start the MCP server",
        code: "npm run build\nnpm start",
      },
      {
        step: 4,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "mcpServers": {
    "salesforce-developer-mcp-server": {
      "command": "node",
      "args": ["path/to/salesforce-developer-mcp-server/dist/index.js"],
      "env": {
        "SALESFORCE_USERNAME": "your_username",
        "SALESFORCE_PASSWORD": "your_password_with_security_token",
        "SALESFORCE_LOGIN_URL": "https://login.salesforce.com"
      }
    }
  }
}`,
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "salesforce-developer-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3002"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Apex class and trigger development with intelligent assistance",
      "Anonymous code execution for testing and debugging",
      "Real-time integration setup with Platform Events",
      "Streaming API configuration for live data feeds",
      "REST API integration development and testing",
      "SOAP web service integration and testing",
      "Heroku Connect data synchronization setup",
      "Code analysis and dependency tracking",
      "Integration debugging and troubleshooting",
      "API performance testing and optimization",
    ],
    githubUrl: "https://github.com/kirtijha/salesforce-developer-mcp-server",
    defaultEndpoint: "ws://localhost:3007",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3007,
        endpoint: "ws://localhost:3007",
        bridge: "mcp-bridge-developer.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3002,
        baseUrl: "http://localhost:3002",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "salesforce-business-mcp-server",
    name: "Salesforce Business MCP Server",
    description:
      "Specialized MCP server with 26 business operation tools for data management, analytics, automation, and content workflows.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Salesforce Business Operations",
    icon: "📊",
    color: "from-green-500 to-emerald-600",
    features: [
      "26 specialized business tools for comprehensive data and process management",
      "Core data operations: SOQL/SOSL queries, CRUD, bulk processing, import/export",
      "Analytics & reporting: dashboards, reports, forecasting, Einstein Analytics",
      "Business automation: Flows, Process Builder, Workflow Rules, approval processes",
      "Communication: email templates, Chatter posts, Knowledge articles, file management",
      "Customer service: case escalation, SLA management, territory assignment",
      "Data quality: duplicate management, data validation, cleansing workflows",
      "Pricing management: price books, product catalogs, pricing strategies",
    ],
    tools: [
      // Core Data Operations
      {
        name: "salesforce_query_records",
        description:
          "Query records using SOQL with relationship support and complex filtering",
        parameters: [
          "objectName",
          "fields",
          "whereClause?",
          "orderBy?",
          "limit?",
        ],
        example:
          'Query with relationships: objectName: "Account", fields: ["Name", "(SELECT FirstName, LastName FROM Contacts)"]',
      },
      {
        name: "salesforce_aggregate_query",
        description:
          "Execute aggregate SOQL queries with GROUP BY, COUNT, SUM, AVG functions",
        parameters: [
          "objectName",
          "selectFields",
          "groupByFields",
          "whereClause?",
          "havingClause?",
        ],
        example:
          'Revenue by industry: selectFields: ["SUM(AnnualRevenue)", "Industry"], groupByFields: ["Industry"]',
      },
      {
        name: "salesforce_dml_records",
        description:
          "Perform CRUD operations with validation and error handling",
        parameters: ["operation", "objectName", "records", "externalIdField?"],
        example:
          'Bulk insert: operation: "insert", objectName: "Contact", records: [{"FirstName": "John", "LastName": "Doe"}]',
      },
      {
        name: "salesforce_bulk_operations",
        description:
          "Handle large-scale data operations with batch processing and monitoring",
        parameters: [
          "operation",
          "objectName",
          "data",
          "batchSize?",
          "concurrencyMode?",
        ],
        example:
          'Bulk update: operation: "update", objectName: "Account", batchSize: 1000, data: "csv_data"',
      },
      {
        name: "salesforce_data_import",
        description:
          "Import data from CSV/JSON with validation, transformation, and error reporting",
        parameters: [
          "operation",
          "objectName",
          "sourceFile",
          "mappings?",
          "validationRules?",
        ],
        example:
          'Import accounts: operation: "import_csv", objectName: "Account", sourceFile: "accounts.csv"',
      },
      {
        name: "salesforce_data_export",
        description:
          "Export data to various formats with filtering and scheduling options",
        parameters: [
          "operation",
          "objectName",
          "fields?",
          "whereClause?",
          "format?",
          "includeDeleted?",
        ],
        example:
          'Export to Excel: operation: "export", objectName: "Opportunity", format: "excel", fields: ["Name", "Amount"]',
      },
      {
        name: "salesforce_data_backup",
        description:
          "Create comprehensive data backups with incremental and full backup options",
        parameters: [
          "operation",
          "backupType?",
          "objects?",
          "schedule?",
          "retentionDays?",
        ],
        example:
          'Full backup: operation: "create_backup", backupType: "full", objects: ["Account", "Contact", "Opportunity"]',
      },

      // Search & Discovery
      {
        name: "salesforce_search_objects",
        description:
          "Search for Salesforce objects by name pattern with metadata analysis",
        parameters: ["searchPattern", "includeCustom?", "includeStandard?"],
        example:
          'Find custom objects: searchPattern: "Custom*", includeCustom: true, includeStandard: false',
      },
      {
        name: "salesforce_search_all",
        description:
          "Perform global SOSL searches across multiple objects with relevance scoring",
        parameters: ["searchTerm", "objects?", "fields?", "limit?", "filters?"],
        example:
          'Global search: searchTerm: "Acme Corp", objects: ["Account", "Contact", "Lead"], limit: 50',
      },
      {
        name: "salesforce_describe_object",
        description:
          "Get comprehensive object metadata including fields, relationships, and permissions",
        parameters: ["objectName", "includeFields?", "includeRelationships?"],
        example:
          'Describe Account: objectName: "Account", includeFields: true, includeRelationships: true',
      },

      // Analytics & Reporting
      {
        name: "salesforce_manage_reports",
        description:
          "Create, modify, and execute reports with advanced filtering and grouping",
        parameters: [
          "operation",
          "reportName?",
          "reportType?",
          "criteria?",
          "groupings?",
        ],
        example:
          'Create report: operation: "create", reportName: "Sales Pipeline", reportType: "Opportunity"',
      },
      {
        name: "salesforce_manage_dashboards",
        description:
          "Build and manage dashboards with components, filters, and scheduling",
        parameters: [
          "operation",
          "dashboardName?",
          "components?",
          "filters?",
          "refreshSchedule?",
        ],
        example:
          'Create dashboard: operation: "create", dashboardName: "Executive Overview", components: [{"type": "chart"}]',
      },
      {
        name: "salesforce_analytics_queries",
        description:
          "Execute Einstein Analytics queries with advanced data modeling",
        parameters: [
          "operation",
          "dataset?",
          "query?",
          "filters?",
          "groupings?",
        ],
        example:
          'Analytics query: operation: "execute_saql", dataset: "opportunities", query: "load \\"opportunities\\""',
      },
      {
        name: "salesforce_forecasting",
        description:
          "Manage sales forecasts with territory-based forecasting and adjustments",
        parameters: [
          "operation",
          "forecastType?",
          "period?",
          "territory?",
          "adjustments?",
        ],
        example:
          'Get forecast: operation: "get_forecast", forecastType: "OpportunityRevenue", period: "quarterly"',
      },

      // Business Process Automation
      {
        name: "salesforce_manage_flows",
        description:
          "Create, activate, and manage Flows for business process automation",
        parameters: [
          "operation",
          "flowName?",
          "flowDefinition?",
          "version?",
          "activateFlow?",
        ],
        example:
          'Create flow: operation: "create", flowName: "Lead Qualification", activateFlow: true',
      },
      {
        name: "salesforce_manage_process_builder",
        description:
          "Configure Process Builder processes with criteria and actions",
        parameters: [
          "operation",
          "processName?",
          "objectName?",
          "criteria?",
          "actions?",
        ],
        example:
          'Create process: operation: "create", processName: "Account Updates", objectName: "Account"',
      },
      {
        name: "salesforce_manage_workflow_rules",
        description:
          "Create and manage workflow rules with field updates and email alerts",
        parameters: [
          "operation",
          "ruleName?",
          "objectName?",
          "criteria?",
          "actions?",
        ],
        example:
          'Create rule: operation: "create", ruleName: "Opportunity Alert", objectName: "Opportunity"',
      },
      {
        name: "salesforce_view_automation_status",
        description:
          "Monitor automation health, execution statistics, and performance metrics",
        parameters: [
          "operation",
          "automationType?",
          "timeFrame?",
          "includeErrors?",
        ],
        example:
          'Check status: operation: "automation_health", automationType: "flows", timeFrame: "last_week"',
      },

      // Communication & Content
      {
        name: "salesforce_manage_email_templates",
        description:
          "Create and manage email templates with merge fields and attachments",
        parameters: [
          "operation",
          "templateName?",
          "templateType?",
          "subject?",
          "body?",
          "folderId?",
        ],
        example:
          'Create template: operation: "create", templateName: "Welcome Email", templateType: "text"',
      },
      {
        name: "salesforce_send_emails",
        description:
          "Send individual and mass emails with templates and tracking",
        parameters: [
          "operation",
          "recipients",
          "templateId?",
          "subject?",
          "body?",
          "trackOpens?",
        ],
        example:
          'Send email: operation: "send_template", recipients: ["contact@example.com"], templateId: "00X..."',
      },
      {
        name: "salesforce_chatter_posts",
        description:
          "Manage Chatter posts, comments, and groups for collaboration",
        parameters: [
          "operation",
          "feedId?",
          "message?",
          "mentions?",
          "attachments?",
        ],
        example:
          'Create post: operation: "create_post", feedId: "0F9...", message: "Project update: milestone reached!"',
      },
      {
        name: "salesforce_knowledge_articles",
        description:
          "Create, publish, and manage Knowledge articles with versioning",
        parameters: [
          "operation",
          "articleType?",
          "title?",
          "content?",
          "categories?",
          "publishStatus?",
        ],
        example:
          'Create article: operation: "create", articleType: "FAQ__kav", title: "How to Reset Password"',
      },
      {
        name: "salesforce_file_management",
        description:
          "Upload, download, share, and organize files with advanced permissions",
        parameters: [
          "operation",
          "fileName?",
          "folderId?",
          "shareWith?",
          "permissions?",
        ],
        example:
          'Upload file: operation: "upload", fileName: "presentation.pdf", folderId: "00l...", shareWith: ["005..."]',
      },

      // Business Operations
      {
        name: "salesforce_case_escalation",
        description:
          "Configure case escalation rules, SLA management, and automated routing",
        parameters: [
          "operation",
          "escalationRule?",
          "caseId?",
          "escalationLevel?",
          "notifyUsers?",
        ],
        example:
          'Create rule: operation: "create_rule", escalationRule: {"criteria": "Priority = \'High\'", "escalateAfterHours": 4}',
      },
      {
        name: "salesforce_manage_duplicates",
        description:
          "Find, merge, and prevent duplicate records with advanced matching rules",
        parameters: [
          "operation",
          "objectName?",
          "matchingRules?",
          "mergeConfig?",
          "previewOnly?",
        ],
        example:
          'Find duplicates: operation: "find_duplicates", objectName: "Contact", matchingRules: ["email", "name"]',
      },
      {
        name: "salesforce_price_books",
        description:
          "Manage price books, product pricing, and pricing strategies",
        parameters: [
          "operation",
          "priceBookName?",
          "products?",
          "currency?",
          "effectiveDate?",
        ],
        example:
          'Create price book: operation: "create", priceBookName: "Enterprise Pricing", currency: "USD"',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install Dependencies",
        description: "Clone the repository and install required packages",
        code: "git clone https://github.com/kirtijha/salesforce-business-mcp-server.git\ncd salesforce-business-mcp-server\nnpm install",
      },
      {
        step: 2,
        title: "Configure Salesforce Connection",
        description:
          "Set up your Salesforce credentials for business operations",
        code: "cp .env.example .env\n# Edit .env with your Salesforce credentials:\nSALESFORCE_USERNAME=your_username\nSALESFORCE_PASSWORD=your_password_with_security_token\nSALESFORCE_LOGIN_URL=https://login.salesforce.com",
      },
      {
        step: 3,
        title: "Build and Start Server",
        description: "Compile TypeScript and start the MCP server",
        code: "npm run build\nnpm start",
      },
      {
        step: 4,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "mcpServers": {
    "salesforce-business-mcp-server": {
      "command": "node",
      "args": ["path/to/salesforce-business-mcp-server/dist/index.js"],
      "env": {
        "SALESFORCE_USERNAME": "your_username",
        "SALESFORCE_PASSWORD": "your_password_with_security_token",
        "SALESFORCE_LOGIN_URL": "https://login.salesforce.com"
      }
    }
  }
}`,
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "salesforce-business-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3001"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Comprehensive data management and analysis workflows",
      "Business intelligence and reporting automation",
      "Customer relationship management and communication",
      "Sales process automation and pipeline management",
      "Marketing campaign management and analytics",
      "Customer service case management and escalation",
      "Content and knowledge management systems",
      "Data quality management and duplicate prevention",
      "Pricing strategy implementation and management",
      "Business process automation and workflow optimization",
    ],
    githubUrl: "https://github.com/kirtijha/salesforce-business-mcp-server",
    defaultEndpoint: "ws://localhost:3008",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3008,
        endpoint: "ws://localhost:3008",
        bridge: "mcp-bridge-business.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3001,
        baseUrl: "http://localhost:3001",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "carbon-salesforce-mcp",
    name: "Carbon for Salesforce MCP Server",
    description:
      "TypeScript-based MCP server providing access to Carbon repository data and Salesforce component information.",
    version: "1.0.0",
    language: "TypeScript",
    category: "Data Access",
    icon: "🎨",
    color: "from-green-500 to-teal-600",
    features: [
      "Carbon repository integration",
      "File and directory browsing",
      "Component metadata access",
      "GitHub API integration",
      "Search capabilities across repositories",
    ],
    tools: [
      {
        name: "getFile",
        description:
          "Retrieve content of specific files from Carbon repository",
        parameters: ["filePath", "repository", "branch"],
        example: 'getFile("src/components/Button.tsx", "carbon-main", "main")',
      },
      {
        name: "listDirectory",
        description: "List contents of directories in Carbon repository",
        parameters: ["directoryPath", "recursive", "filter"],
        example: 'listDirectory("src/components", true, "*.tsx")',
      },
      {
        name: "searchFiles",
        description: "Search for files and content across Carbon repository",
        parameters: ["query", "fileTypes", "scope"],
        example:
          'searchFiles("Button component", [".tsx", ".ts"], "components")',
      },
      {
        name: "getRepositoryInfo",
        description: "Get metadata and information about Carbon repository",
        parameters: ["repository", "includeStats"],
        example: 'getRepositoryInfo("carbon-main", true)',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install Node.js Dependencies",
        description: "Install required npm packages",
        code: "npm install",
      },
      {
        step: 2,
        title: "Configure TypeScript",
        description: "Ensure TypeScript configuration is properly set up",
        code: "npx tsc --init",
      },
      {
        step: 3,
        title: "Set Environment Variables",
        description: "Configure GitHub API tokens and repository access",
      },
      {
        step: 4,
        title: "Build and Start Server",
        description: "Compile TypeScript and start the MCP server",
        code: "npm run build && npm start",
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "servers": {
    "carbon-salesforce": {
      "command": "node",
      "args": [
        "/path/to/carbon-salesforce-mcp-server/dist/index.js"
      ],
      "env": {
        "IBM_GITHUB_TOKEN": "\${input:github_token}"
      }
    }
  }
}`,
      },
      {
        step: 6,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "carbon-salesforce-mcp": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3005"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Access Carbon design system components",
      "Retrieve component documentation",
      "Search for implementation patterns",
      "Component metadata analysis",
      "Design system consistency checks",
    ],
    githubUrl: "https://github.com/your-org/carbon-salesforce-mcp-server",
    defaultEndpoint: "ws://localhost:3009",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3009,
        endpoint: "ws://localhost:3009",
        bridge: "mcp-bridge-carbon.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3005,
        baseUrl: "http://localhost:3005",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "milvus-mcp-server",
    name: "Milvus MCP Server",
    description:
      "Advanced Python-based MCP server for vector database operations with 17 specialized tools for semantic search, RAG workflows, and AI-powered code discovery.",
    version: "1.0.0",
    language: "Python",
    category: "Vector Database",
    icon: "🧠",
    color: "from-blue-500 to-cyan-600",
    features: [
      "17 specialized vector database tools for comprehensive collection management",
      "Multi-collection search with intelligent result merging strategies",
      "Advanced expression filtering for precise code targeting and pattern matching",
      "Batch search operations with concurrency control and timeout protection",
      "Hybrid search combining text (BM25) and vector similarity with RRF ranking",
      "Vector similarity search using COSINE, L2, and IP distance metrics",
      "Collection lifecycle management: create, load, release, and delete operations",
      "Real-time data insertion and deletion with filter-based entity management",
      "Database switching and multi-tenant support for organized data access",
      "RAG-optimized tools for semantic code discovery and pattern analysis",
      "Production-ready error handling with detailed diagnostics and recovery",
      "Salesforce code search optimization with 768-dimensional embeddings",
    ],
    tools: [
      // Core Search & Retrieval Tools
      {
        name: "milvus_multi_collection_search",
        description:
          "Search across multiple collections simultaneously with unified result merging for comprehensive code discovery",
        parameters: ["query", "collections", "top_k?", "merge_strategy?"],
        example:
          'Search across code types: query: "authentication logic", collections: ["apex_code", "apex_test_code"], merge_strategy: "interleaved"',
      },
      {
        name: "milvus_expression_filter_search",
        description:
          "Advanced Milvus expression filtering for precise code targeting with complex filter expressions",
        parameters: [
          "collection_name",
          "query",
          "filter_expression",
          "top_k?",
          "include_metadata?",
        ],
        example:
          'Find specific patterns: filter_expression: \'text like "%AccountService%"\', collection_name: "apex_code"',
      },
      {
        name: "milvus_batch_search",
        description:
          "Execute multiple search operations concurrently with timeout protection and error recovery",
        parameters: [
          "queries",
          "max_concurrent?",
          "timeout_seconds?",
          "return_aggregated?",
        ],
        example:
          'Bulk search: queries: [{"query": "auth", "collection": "apex_code"}, {"query": "test", "collection": "test_code"}]',
      },
      {
        name: "milvus_vector_search",
        description:
          "Perform vector similarity search using embeddings with configurable distance metrics",
        parameters: [
          "collection_name",
          "vector",
          "vector_field?",
          "limit?",
          "output_fields?",
          "metric_type?",
          "filter_expr?",
        ],
        example:
          'Semantic search: vector: [0.1, 0.2, ...], metric_type: "COSINE", collection_name: "apex_code"',
      },
      {
        name: "milvus_hybrid_search",
        description:
          "Combine text (BM25) and vector search with RRF ranking for optimal semantic and keyword matching",
        parameters: [
          "collection_name",
          "query_text",
          "text_field",
          "vector",
          "vector_field",
          "limit?",
          "output_fields?",
          "filter_expr?",
        ],
        example:
          'Hybrid search: query_text: "user authentication", vector: [768-dim], text_field: "text", vector_field: "vector"',
      },
      {
        name: "milvus_query",
        description:
          "Query collections using filter expressions with field selection and result limiting",
        parameters: [
          "collection_name",
          "filter_expr",
          "output_fields?",
          "limit?",
        ],
        example:
          'Filter query: collection_name: "apex_code", filter_expr: \'pk > 1000\', output_fields: ["text", "pk"]',
      },

      // Collection Management Tools
      {
        name: "milvus_collection_info",
        description:
          "Get detailed collection metadata including schema, statistics, and loading status",
        parameters: ["collection_name"],
        example:
          'Inspect collection: collection_name: "apex_code" - returns schema, stats, and metadata',
      },
      {
        name: "milvus_create_collection",
        description:
          "Create new collections with custom schema definitions and index configurations",
        parameters: ["collection_name", "collection_schema", "index_params?"],
        example:
          'Create collection: collection_name: "new_code", collection_schema: {"dimension": 768, "fields": [...]}',
      },
      {
        name: "milvus_load_collection",
        description:
          "Load collections into memory for search operations with replica configuration",
        parameters: ["collection_name", "replica_number?"],
        example:
          'Load for search: collection_name: "apex_code", replica_number: 1',
      },
      {
        name: "milvus_release_collection",
        description:
          "Release collections from memory to free resources when search operations are not needed",
        parameters: ["collection_name"],
        example:
          'Free memory: collection_name: "apex_code" - releases collection from memory',
      },

      // Data Management Tools
      {
        name: "milvus_insert_data",
        description:
          "Insert new records into collections with bulk operation support for data migration",
        parameters: ["collection_name", "data"],
        example:
          'Bulk insert: collection_name: "apex_code", data: [{"text": "code snippet", "vector": [...], "pk": 1}]',
      },
      {
        name: "milvus_delete_entities",
        description:
          "Delete entities from collections using filter expressions for data cleanup and management",
        parameters: ["collection_name", "filter_expr"],
        example:
          "Delete old data: collection_name: \"apex_code\", filter_expr: 'pk < 1000'",
      },

      // Database Management Tools
      {
        name: "milvus_list_databases",
        description:
          "List all available databases in the Milvus instance for multi-tenant environments",
        parameters: [],
        example:
          "List databases: No parameters required - returns all available databases",
      },
      {
        name: "milvus_use_database",
        description:
          "Switch between different databases for organized data access and multi-tenant support",
        parameters: ["db_name"],
        example:
          'Switch database: db_name: "production" - switches active database context',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Clone Repository",
        description: "Get the Milvus MCP server source code",
        code: "git clone https://github.com/kirtijha/mcp-server-isc-milvus.git\ncd mcp-server-isc-milvus",
      },
      {
        step: 2,
        title: "Install Dependencies",
        description:
          "Install Python dependencies using uv (recommended) or pip",
        code: "uv sync  # or pip install -r requirements.txt",
      },
      {
        step: 3,
        title: "Start Milvus Database",
        description: "Ensure Milvus is running and accessible",
        code: "docker run -p 19530:19530 -p 9091:9091 milvusdb/milvus:latest",
      },
      {
        step: 4,
        title: "Configure Connection",
        description: "Set up database connection environment variables",
        code: 'export MILVUS_URI="http://localhost:19530"\nexport MILVUS_TOKEN="your_token"  # optional\nexport MILVUS_DB="default"',
      },
      {
        step: 5,
        title: "Run Server",
        description: "Start the MCP server with connection parameters",
        code: "python run_server.py --uri http://localhost:19530 --db-name default",
      },
      {
        step: 6,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "servers": {
    "milvus": {
      "command": "/Users/your-username/.local/bin/uv",
      "args": [
        "--directory",
        "/path/to/mcp-server-isc-milvus",
        "run",
        "run_server.py",
        "--milvus-uri",
        "your-milvus-uri"
      ],
      "type": "stdio"
    }
  }
}`,
      },
      {
        step: 7,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "milvus-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3006"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Semantic code search and discovery across large Salesforce codebases",
      "AI-powered code pattern matching and similarity analysis",
      "Retrieval Augmented Generation (RAG) for intelligent code assistance",
      "Multi-collection code organization with cross-repository search",
      "Vector-based documentation and knowledge base search",
      "Automated code review assistance with similarity detection",
      "Developer productivity enhancement through smart code recommendations",
      "Enterprise code governance with pattern analysis and compliance checking",
      "API documentation search with semantic understanding",
      "Code refactoring assistance through pattern identification",
      "Training data management for AI/ML code generation models",
      "Real-time code search integration for IDE and development tools",
    ],
    githubUrl: "https://github.com/kirtijha/mcp-server-isc-milvus",
    defaultEndpoint: "ws://localhost:3010",
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3010,
        endpoint: "ws://localhost:3010",
        bridge: "mcp-bridge-milvus.js",
        description:
          "Legacy WebSocket connection via bridge (compatible with existing setup)",
      },
      http: {
        enabled: true,
        port: 3006,
        baseUrl: "http://localhost:3006",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "atlassian-mcp-server",
    name: "Atlassian MCP Server",
    description:
      "Production-ready MCP server for Atlassian products (Confluence & Jira) with 27 tools for content management, issue tracking, and team collaboration. Supports both Cloud and Server/Data Center deployments.",
    version: "0.6.4",
    language: "Python",
    category: "Content Management",
    icon: "🏢",
    color: "from-blue-600 to-purple-600",
    features: [
      "27 comprehensive Atlassian tools (9 Confluence + 18 Jira)",
      "Confluence content management: search, create, update, delete pages",
      "Jira issue tracking: full CRUD operations, transitions, worklog",
      "Advanced search capabilities with JQL and CQL queries",
      "File attachments and content processing",
      "Epic and sprint management for agile workflows",
      "Comment and collaboration features",
      "Production-ready with real API integration",
      "Support for both Atlassian Cloud and Server/Data Center",
      "SSL verification and security configurations",
      "Comprehensive error handling and logging",
      "Environment-based service detection",
    ],
    tools: [
      // Confluence Tools (9 total)
      {
        name: "confluence_search",
        description: "Search Confluence content using CQL queries",
        parameters: ["query", "limit", "start"],
        example:
          'query: "space = DEV AND type = page" - search pages in DEV space',
      },
      {
        name: "confluence_get_page",
        description: "Retrieve Confluence page content by ID",
        parameters: ["pageId", "expand"],
        example: "pageId: 123456 - get page content with metadata",
      },
      {
        name: "confluence_get_page_children",
        description: "Get child pages of a specific Confluence page",
        parameters: ["pageId", "limit"],
        example: "pageId: 123456 - get all child pages",
      },
      {
        name: "confluence_get_page_ancestors",
        description: "Get ancestor pages of a specific Confluence page",
        parameters: ["pageId"],
        example: "pageId: 123456 - get page hierarchy",
      },
      {
        name: "confluence_get_comments",
        description: "Get comments for a specific Confluence page",
        parameters: ["pageId", "limit"],
        example: "pageId: 123456 - get page comments",
      },
      {
        name: "confluence_create_page",
        description: "Create new Confluence page in specified space",
        parameters: ["title", "content", "spaceKey", "parentId"],
        example:
          'title: "API Documentation", spaceKey: "DEV" - create new page',
      },
      {
        name: "confluence_update_page",
        description: "Update existing Confluence page content",
        parameters: ["pageId", "title", "content", "version"],
        example: 'pageId: 123456, title: "Updated Title" - update page',
      },
      {
        name: "confluence_delete_page",
        description: "Delete a Confluence page",
        parameters: ["pageId"],
        example: "pageId: 123456 - delete page",
      },
      {
        name: "confluence_attach_content",
        description: "Attach files to a Confluence page",
        parameters: ["pageId", "filename", "content"],
        example: 'pageId: 123456, filename: "document.pdf" - attach file',
      },
      // Jira Tools (18 total)
      {
        name: "jira_get_issue",
        description: "Retrieve detailed Jira issue information",
        parameters: ["issueKey", "fields"],
        example: "issueKey: PROJ-123 - get complete issue details",
      },
      {
        name: "jira_search",
        description: "Search Jira issues using JQL queries",
        parameters: ["jql", "maxResults", "startAt"],
        example: 'jql: "project = PROJ AND status = Open" - find open issues',
      },
      {
        name: "jira_get_project_issues",
        description: "Get all issues for a specific project",
        parameters: ["projectKey", "maxResults"],
        example: "projectKey: PROJ - get all project issues",
      },
      {
        name: "jira_get_epic_issues",
        description: "Get all issues linked to a specific epic",
        parameters: ["epicKey"],
        example: "epicKey: PROJ-100 - get epic issues",
      },
      {
        name: "jira_get_transitions",
        description: "Get available transitions for a Jira issue",
        parameters: ["issueKey"],
        example: "issueKey: PROJ-123 - get available transitions",
      },
      {
        name: "jira_get_worklog",
        description: "Get worklog entries for a Jira issue",
        parameters: ["issueKey"],
        example: "issueKey: PROJ-123 - get time tracking",
      },
      {
        name: "jira_download_attachments",
        description: "Download attachments from a Jira issue",
        parameters: ["issueKey"],
        example: "issueKey: PROJ-123 - download attachments",
      },
      {
        name: "jira_get_agile_boards",
        description: "Get list of agile boards",
        parameters: ["projectKey"],
        example: "projectKey: PROJ - get project boards",
      },
      {
        name: "jira_get_board_issues",
        description: "Get issues for a specific agile board",
        parameters: ["boardId"],
        example: "boardId: 1 - get board issues",
      },
      {
        name: "jira_get_sprints_from_board",
        description: "Get sprints from an agile board",
        parameters: ["boardId"],
        example: "boardId: 1 - get board sprints",
      },
      {
        name: "jira_get_sprint_issues",
        description: "Get issues for a specific sprint",
        parameters: ["sprintId"],
        example: "sprintId: 10 - get sprint issues",
      },
      {
        name: "jira_create_issue",
        description: "Create new Jira issue with specified fields",
        parameters: ["projectKey", "issueType", "summary", "description"],
        example:
          'projectKey: PROJ, issueType: "Bug", summary: "Fix login issue"',
      },
      {
        name: "jira_update_issue",
        description: "Update existing Jira issue fields",
        parameters: ["issueKey", "fields"],
        example: 'issueKey: PROJ-123, fields: {summary: "Updated summary"}',
      },
      {
        name: "jira_delete_issue",
        description: "Delete a Jira issue",
        parameters: ["issueKey"],
        example: "issueKey: PROJ-123 - delete issue",
      },
      {
        name: "jira_add_comment",
        description: "Add comment to a Jira issue",
        parameters: ["issueKey", "comment"],
        example: 'issueKey: PROJ-123, comment: "Fixed in latest build"',
      },
      {
        name: "jira_add_worklog",
        description: "Add work log entry to a Jira issue",
        parameters: ["issueKey", "timeSpent", "comment"],
        example: 'issueKey: PROJ-123, timeSpent: "2h", comment: "Bug fixing"',
      },
      {
        name: "jira_link_to_epic",
        description: "Link an issue to an epic",
        parameters: ["issueKey", "epicKey"],
        example: "issueKey: PROJ-123, epicKey: PROJ-100 - link to epic",
      },
      {
        name: "jira_transition_issue",
        description: "Transition issue to different status",
        parameters: ["issueKey", "transitionId"],
        example: "issueKey: PROJ-123, transitionId: 31 - move to In Progress",
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Clone Repository",
        description: "Clone the Atlassian MCP server repository",
        code: "git clone git@github.ibm.com:kirtijha/mcp-isc-atlassian.git\ncd mcp-isc-atlassian",
      },
      {
        step: 2,
        title: "Install Dependencies",
        description: "Set up Python environment and install dependencies",
        code: "python -m venv .venv\nsource .venv/bin/activate\npip install -e .\npip install fastapi uvicorn md2conf markdownify",
      },
      {
        step: 3,
        title: "Configure Environment",
        description: "Set up Atlassian credentials in environment variables",
        code: "# For Cloud\nexport CONFLUENCE_URL=https://your-company.atlassian.net/wiki\nexport CONFLUENCE_USERNAME=your.email@company.com\nexport CONFLUENCE_API_TOKEN=your_api_token\nexport JIRA_URL=https://your-company.atlassian.net\nexport JIRA_USERNAME=your.email@company.com\nexport JIRA_API_TOKEN=your_api_token",
      },
      {
        step: 4,
        title: "Start HTTP Server",
        description: "Launch the production HTTP server",
        code: "python http_server.py",
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "servers": {
    "mcp-atlassian": {
      "command": "/Users/your-username/.local/bin/uvx",
      "args": [
        "mcp-atlassian",
        "--jira-url=https://your-company.atlassian.net",
        "--jira-username=your.email@company.com",
        "--jira-token=your_jira_api_token"
      ],
      "type": "stdio"
    }
  }
}`,
      },
      {
        step: 6,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "atlassian-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3007"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Content management and documentation workflows",
      "Issue tracking and project management",
      "Team collaboration and knowledge sharing",
      "Automated reporting and analytics",
      "Integration with development workflows",
      "Sprint and epic management",
    ],
    githubUrl: "https://github.ibm.com/kirtijha/mcp-isc-atlassian",
    defaultEndpoint: "http://localhost:3007",
    httpEndpoint: "http://localhost:3007",
    websocketEndpoint: "ws://localhost:3011",
    supportsHttp: true,
    supportsWebSocket: true,
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3011,
        endpoint: "ws://localhost:3011",
        bridge: "mcp-bridge-atlassian.js",
        description: "WebSocket bridge connection (legacy support)",
      },
      http: {
        enabled: true,
        port: 3007,
        baseUrl: "http://localhost:3007",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "box-mcp-server",
    name: "Box MCP Server",
    description:
      "Enterprise MCP server for Box cloud storage with 42 tools for file management, AI-powered content analysis, user administration, and document generation. Production-ready with OAuth/CCG authentication.",
    version: "1.0.0",
    language: "Python",
    category: "File Management",
    icon: "📦",
    color: "from-indigo-500 to-blue-600",
    features: [
      "42 comprehensive Box tools covering entire API surface",
      "File operations: upload, download, search, metadata management",
      "Folder management: create, organize, share, permissions",
      "Box AI integration: content analysis, intelligent querying",
      "User and group administration: enterprise management",
      "Document generation: Box DocGen templates and workflows",
      "Advanced search: content-based, metadata, and semantic search",
      "Security features: access controls, audit trails, compliance",
      "Production-ready with OAuth and CCG authentication",
      "Real-time context management with Box API",
      "Comprehensive error handling and logging",
      "CORS support for web application integration",
    ],
    tools: [
      // Generic tools (2)
      {
        name: "box_who_am_i",
        description: "Get current user information and check connection status",
        parameters: [],
        example: "Get user details and verify Box API connection",
      },
      {
        name: "box_authorize_app_tool",
        description: "Start the Box application authorization process",
        parameters: [],
        example: "Initiate OAuth flow for Box authentication",
      },
      // Search tools (2)
      {
        name: "box_search_tool",
        description:
          "Search for files and folders in Box with advanced filters",
        parameters: [
          "query",
          "file_extensions",
          "where_to_look_for_query",
          "ancestor_folder_ids",
        ],
        example:
          'query: "quarterly report", file_extensions: ["pdf", "docx"] - find reports',
      },
      {
        name: "box_search_folder_by_name_tool",
        description: "Locate a folder in Box by its name",
        parameters: ["folder_name"],
        example: 'folder_name: "Projects" - find folders named Projects',
      },
      // AI tools (8)
      {
        name: "box_ai_ask_file_single_tool",
        description: "Query Box AI about a specific file's content",
        parameters: ["file_id", "prompt", "ai_agent_id"],
        example:
          'file_id: 12345, prompt: "Summarize this document" - AI analysis',
      },
      {
        name: "box_ai_ask_file_multi_tool",
        description: "Query Box AI using multiple files",
        parameters: ["file_ids", "prompt"],
        example: 'file_ids: [12345, 67890], prompt: "Compare these documents"',
      },
      {
        name: "box_ai_ask_hub_tool",
        description:
          "Ask Box AI to search and analyze content across the enterprise",
        parameters: ["prompt"],
        example: 'prompt: "Find all quarterly reports from 2024"',
      },
      {
        name: "box_ai_extract_freeform_tool",
        description:
          "Extract information from file using AI in freeform format",
        parameters: ["file_id", "prompt"],
        example: 'file_id: 12345, prompt: "Extract key metrics and findings"',
      },
      {
        name: "box_ai_extract_structured_using_fields_tool",
        description:
          "Extract structured data from file using predefined fields",
        parameters: ["file_id", "fields"],
        example: 'file_id: 12345, fields: ["name", "date", "amount"]',
      },
      {
        name: "box_ai_extract_structured_using_template_tool",
        description: "Extract structured data using a predefined template",
        parameters: ["file_id", "template_key"],
        example: 'file_id: 12345, template_key: "invoice_template"',
      },
      {
        name: "box_ai_extract_structured_enhanced_using_fields_tool",
        description: "Enhanced structured data extraction with advanced AI",
        parameters: ["file_id", "fields", "context"],
        example:
          'file_id: 12345, fields: ["total", "date"], context: "financial"',
      },
      {
        name: "box_ai_extract_structured_enhanced_using_template_tool",
        description: "Enhanced template-based extraction with AI improvements",
        parameters: ["file_id", "template_key", "context"],
        example: 'file_id: 12345, template_key: "contract_template"',
      },
      // User tools (4)
      {
        name: "box_users_list_tool",
        description: "List all users in the Box enterprise",
        parameters: [],
        example: "Get complete list of enterprise users",
      },
      {
        name: "box_users_locate_by_email_tool",
        description: "Find a user by their email address",
        parameters: ["email"],
        example: 'email: "user@company.com" - find user by email',
      },
      {
        name: "box_users_locate_by_name_tool",
        description: "Find a user by their name",
        parameters: ["name"],
        example: 'name: "John Smith" - find user by name',
      },
      {
        name: "box_users_search_by_name_or_email_tool",
        description: "Search for users by name or email",
        parameters: ["query"],
        example: 'query: "john" - search users by name or email',
      },
      // Group tools (3)
      {
        name: "box_groups_search_tool",
        description: "Search for groups by name (partial match)",
        parameters: ["query"],
        example: 'query: "admin" - find admin groups',
      },
      {
        name: "box_groups_list_members_tool",
        description: "List all members of a specific group",
        parameters: ["group_id"],
        example: "group_id: 12345 - get group members",
      },
      {
        name: "box_groups_list_by_user_tool",
        description: "List all groups that a specific user belongs to",
        parameters: ["user_id"],
        example: "user_id: 12345 - get user's groups",
      },
      // File tools (6)
      {
        name: "box_read_tool",
        description: "Read and extract text content from Box files",
        parameters: ["file_id"],
        example: "file_id: 12345 - extract text from document",
      },
      {
        name: "box_list_folder_content_by_folder_id",
        description: "List folder contents using folder ID",
        parameters: ["folder_id", "is_recursive"],
        example:
          "folder_id: 0, is_recursive: true - list root folder recursively",
      },
      {
        name: "box_manage_folder_tool",
        description: "Create, update, or delete folders in Box",
        parameters: ["action", "folder_id", "name", "parent_id", "description"],
        example:
          'action: "create", name: "Projects", parent_id: "0" - create folder',
      },
      {
        name: "box_upload_file_from_path_tool",
        description: "Upload a file to Box from local filesystem path",
        parameters: ["file_path", "folder_id", "new_file_name"],
        example: 'file_path: "/local/file.pdf", folder_id: "0" - upload file',
      },
      {
        name: "box_upload_file_from_content_tool",
        description: "Upload content as a new file to Box",
        parameters: ["content", "file_name", "folder_id", "is_base64"],
        example:
          'content: "Hello World", file_name: "test.txt" - create new file',
      },
      {
        name: "box_download_file_tool",
        description: "Download a file from Box",
        parameters: ["file_id", "save_file", "save_path"],
        example: "file_id: 12345, save_file: true - download file locally",
      },
      // Metadata tools (6)
      {
        name: "box_metadata_template_create_tool",
        description: "Create a metadata template",
        parameters: ["display_name", "fields", "template_key"],
        example:
          'display_name: "Invoice Template", fields: [{"type": "string", "key": "vendor"}]',
      },
      {
        name: "box_metadata_template_get_by_name_tool",
        description: "Retrieve a metadata template by its name",
        parameters: ["template_name"],
        example: 'template_name: "Invoice Template" - get template',
      },
      {
        name: "box_metadata_set_instance_on_file_tool",
        description: "Set a metadata instance on a file",
        parameters: ["template_key", "file_id", "metadata"],
        example:
          'template_key: "invoice", file_id: 12345, metadata: {"vendor": "ACME"}',
      },
      {
        name: "box_metadata_get_instance_on_file_tool",
        description: "Get a metadata instance from a file",
        parameters: ["file_id", "template_key"],
        example: 'file_id: 12345, template_key: "invoice" - get file metadata',
      },
      {
        name: "box_metadata_update_instance_on_file_tool",
        description: "Update a metadata instance on a file",
        parameters: [
          "file_id",
          "template_key",
          "metadata",
          "remove_non_included_data",
        ],
        example:
          'file_id: 12345, template_key: "invoice", metadata: {"amount": 1000}',
      },
      {
        name: "box_metadata_delete_instance_on_file_tool",
        description: "Delete a metadata instance from a file",
        parameters: ["file_id", "template_key"],
        example: 'file_id: 12345, template_key: "invoice" - remove metadata',
      },
      // Doc Gen tools (11)
      {
        name: "box_docgen_create_batch_tool",
        description:
          "Generate documents using Box DocGen template and JSON data",
        parameters: [
          "file_id",
          "destination_folder_id",
          "user_input_file_path",
          "output_type",
        ],
        example:
          'file_id: 12345, destination_folder_id: 0, user_input_file_path: "data.json"',
      },
      {
        name: "box_docgen_get_job_by_id_tool",
        description: "Fetch a single DocGen job by its ID",
        parameters: ["job_id"],
        example: "job_id: abc123 - get job details",
      },
      {
        name: "box_docgen_list_jobs_tool",
        description: "List all DocGen jobs associated with current user",
        parameters: ["marker", "limit"],
        example: "marker: null, limit: 10 - list recent jobs",
      },
      {
        name: "box_docgen_list_jobs_by_batch_tool",
        description: "List DocGen jobs belonging to a specific batch",
        parameters: ["batch_id", "marker", "limit"],
        example: "batch_id: batch123 - get batch jobs",
      },
      {
        name: "box_docgen_template_create_tool",
        description: "Mark a file as a Box DocGen template",
        parameters: ["file_id"],
        example: "file_id: 12345 - mark as template",
      },
      {
        name: "box_docgen_template_list_tool",
        description: "List all available Box DocGen templates",
        parameters: ["marker", "limit"],
        example: "List all document generation templates",
      },
      {
        name: "box_docgen_template_get_by_id_tool",
        description: "Retrieve details of a specific DocGen template",
        parameters: ["template_id"],
        example: "template_id: tmpl123 - get template details",
      },
      {
        name: "box_docgen_template_list_tags_tool",
        description: "List all tags associated with a DocGen template",
        parameters: ["template_id", "template_version_id", "marker", "limit"],
        example: "template_id: tmpl123 - get template tags",
      },
      {
        name: "box_docgen_template_list_jobs_tool",
        description: "List all DocGen jobs that used a specific template",
        parameters: ["template_id", "marker", "limit"],
        example: "template_id: tmpl123 - get template usage",
      },
      {
        name: "box_docgen_template_get_by_name_tool",
        description: "Retrieve a DocGen template by name",
        parameters: ["template_name"],
        example: 'template_name: "Invoice Template" - find template by name',
      },
      {
        name: "box_docgen_create_single_file_from_user_input_tool",
        description: "Create single document from user input data",
        parameters: ["template_id", "user_input", "output_type"],
        example:
          'template_id: tmpl123, user_input: {"name": "John"}, output_type: "pdf"',
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Clone Repository",
        description: "Clone the Box MCP server repository",
        code: "git clone git@github.ibm.com:kirtijha/mcp-isc-box.git\ncd mcp-isc-box",
      },
      {
        step: 2,
        title: "Install Dependencies",
        description: "Set up Python environment and install dependencies",
        code: "python -m venv .venv\nsource .venv/bin/activate\npip install -e .\npip install fastapi uvicorn",
      },
      {
        step: 3,
        title: "Configure Box Credentials",
        description: "Set up Box API credentials in .env file",
        code: "# For OAuth\nBOX_CLIENT_ID=your_client_id\nBOX_CLIENT_SECRET=your_client_secret\nBOX_REDIRECT_URL=http://localhost:8000/callback\n\n# For CCG\nBOX_CLIENT_ID=your_client_id\nBOX_CLIENT_SECRET=your_client_secret\nBOX_SUBJECT_TYPE=user\nBOX_SUBJECT_ID=your_user_id",
      },
      {
        step: 4,
        title: "Start HTTP Server",
        description: "Launch the production HTTP server",
        code: "python http_server.py",
      },
      {
        step: 5,
        title: "Claude Desktop Configuration - Local Setup",
        description: "Configure Claude Desktop for local development",
        code: `{
  "servers": {
    "mcp-server-box": {
      "command": "uv",
      "args": [
        "--directory",
        "/path/to/mcp-server-box",
        "run",
        "src/mcp_server_box.py",
        "--auth",
        "ccg"
      ]
    }
  }
}`,
      },
      {
        step: 6,
        title: "Claude Desktop Configuration - Remote/Production",
        description: "Configure Claude Desktop for remote HTTP API access",
        code: `{
  "mcpServers": {
    "box-mcp-server": {
      "command": "uvx",
      "args": ["mcp", "--server", "http://localhost:3008"],
      "env": {
        "MCP_API_KEY": "your_api_key"
      }
    }
  }
}`,
      },
    ],
    useCases: [
      "Enterprise file and content management",
      "AI-powered document analysis and insights",
      "Automated document generation workflows",
      "User and permission management",
      "Content migration and organization",
      "Compliance and audit trail management",
    ],
    githubUrl: "https://github.ibm.com/kirtijha/mcp-isc-box",
    defaultEndpoint: "http://localhost:3008",
    httpEndpoint: "http://localhost:3008",
    websocketEndpoint: "ws://localhost:3012",
    supportsHttp: true,
    supportsWebSocket: true,
    connectionModes: {
      websocket: {
        enabled: true,
        port: 3012,
        endpoint: "ws://localhost:3012",
        bridge: "mcp-bridge-box.js",
        description: "WebSocket bridge connection (legacy support)",
      },
      http: {
        enabled: true,
        port: 3008,
        baseUrl: "http://localhost:3008",
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
        description: "Direct HTTP API access (modern, no bridge required)",
      },
    },
    hostingType: "both",
    isHosted: true,
  },
  {
    id: "github-mcp-server",
    name: "GitHub MCP Server",
    description:
      "GitHub's official MCP Server providing comprehensive GitHub API access with 92 specialized tools across 14 toolsets for complete repository management, workflow automation, and collaboration.",
    version: "2.0.0",
    language: "Go",
    category: "Developer Tools",
    icon: "🐙",
    color: "from-gray-800 to-black",
    features: [
      "92 specialized GitHub API tools across 14 comprehensive toolsets",
      "Actions: Complete workflow management, runs, jobs, artifacts, and automation",
      "Repositories: Full CRUD operations, commits, branches, tags, releases, and content management",
      "Pull Requests: Create, review, merge, status tracking, and collaborative workflows",
      "Issues: Advanced issue management, sub-issues, comments, and project integration",
      "Code Security: Scanning alerts, vulnerability management, and security analysis",
      "Notifications: Real-time updates, subscription management, and activity tracking",
      "Search: Powerful search across repositories, code, users, and organizations",
      "Gists: Code snippet management, sharing, and version control",
      "Discussions: Community engagement, Q&A, and knowledge sharing",
      "Teams & Organizations: Membership management and access control",
      "Dependabot: Automated dependency updates and security alerts",
      "Security Advisories: Vulnerability reporting and management",
      "Secret Scanning: Credential leak detection and remediation",
      "Dynamic toolset management with read-only mode support",
      "Comprehensive authentication and rate limiting",
      "Enterprise server support with data residency compliance",
      "Multi-language support with i18n capabilities",
    ],
    tools: [
      // Actions Toolset (14 tools)
      {
        name: "list_workflows",
        description: "List all workflows in a repository",
        parameters: ["owner", "repo", "page", "per_page"],
      },
      {
        name: "list_workflow_runs",
        description: "List workflow runs for a specific workflow",
        parameters: ["owner", "repo", "workflow_id", "page", "per_page"],
      },
      {
        name: "run_workflow",
        description: "Trigger a workflow run manually",
        parameters: ["owner", "repo", "workflow_id", "ref", "inputs"],
      },
      {
        name: "get_workflow_run",
        description: "Get details about a specific workflow run",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "get_workflow_run_logs",
        description: "Download logs for a workflow run",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "list_workflow_jobs",
        description: "List jobs for a workflow run",
        parameters: ["owner", "repo", "run_id", "page", "per_page"],
      },
      {
        name: "get_job_logs",
        description: "Download logs for a specific job",
        parameters: ["owner", "repo", "job_id"],
      },
      {
        name: "rerun_workflow_run",
        description: "Re-run a workflow run",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "rerun_failed_jobs",
        description: "Re-run only failed jobs in a workflow run",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "cancel_workflow_run",
        description: "Cancel a running workflow",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "list_workflow_run_artifacts",
        description: "List artifacts for a workflow run",
        parameters: ["owner", "repo", "run_id", "page", "per_page"],
      },
      {
        name: "download_workflow_run_artifact",
        description: "Download a specific workflow artifact",
        parameters: ["owner", "repo", "artifact_id"],
      },
      {
        name: "delete_workflow_run_logs",
        description: "Delete logs for a workflow run",
        parameters: ["owner", "repo", "run_id"],
      },
      {
        name: "get_workflow_run_usage",
        description: "Get billing usage for a workflow run",
        parameters: ["owner", "repo", "run_id"],
      },

      // Repositories Toolset (21 tools)
      {
        name: "get_commit",
        description: "Get details about a specific commit",
        parameters: ["owner", "repo", "ref"],
      },
      {
        name: "list_commits",
        description: "List commits in a repository",
        parameters: ["owner", "repo", "sha", "path", "page", "per_page"],
      },
      {
        name: "list_branches",
        description: "List all branches in a repository",
        parameters: ["owner", "repo", "page", "per_page"],
      },
      {
        name: "create_or_update_file",
        description: "Create or update a file in a repository",
        parameters: ["owner", "repo", "path", "message", "content", "sha"],
      },
      {
        name: "create_repository",
        description: "Create a new repository",
        parameters: ["name", "description", "private", "auto_init"],
      },
      {
        name: "get_file_contents",
        description: "Get the contents of a file",
        parameters: ["owner", "repo", "path", "ref"],
      },
      {
        name: "fork_repository",
        description: "Fork a repository",
        parameters: ["owner", "repo", "organization"],
      },
      {
        name: "delete_file",
        description: "Delete a file from a repository",
        parameters: ["owner", "repo", "path", "message", "sha"],
      },
      {
        name: "create_branch",
        description: "Create a new branch",
        parameters: ["owner", "repo", "branch", "sha"],
      },
      {
        name: "push_files",
        description: "Push multiple files to a repository",
        parameters: ["owner", "repo", "branch", "files", "message"],
      },
      {
        name: "list_tags",
        description: "List all tags in a repository",
        parameters: ["owner", "repo", "page", "per_page"],
      },
      {
        name: "get_tag",
        description: "Get details about a specific tag",
        parameters: ["owner", "repo", "tag"],
      },
      {
        name: "list_releases",
        description: "List all releases in a repository",
        parameters: ["owner", "repo", "page", "per_page"],
      },
      {
        name: "get_latest_release",
        description: "Get the latest release",
        parameters: ["owner", "repo"],
      },
      {
        name: "get_release_by_tag",
        description: "Get a release by tag name",
        parameters: ["owner", "repo", "tag"],
      },
      {
        name: "list_starred_repositories",
        description: "List starred repositories for a user",
        parameters: ["username", "page", "per_page"],
      },
      {
        name: "star_repository",
        description: "Star a repository",
        parameters: ["owner", "repo"],
      },
      {
        name: "unstar_repository",
        description: "Unstar a repository",
        parameters: ["owner", "repo"],
      },

      // Pull Requests Toolset (17 tools)
      {
        name: "get_pull_request",
        description: "Get details about a pull request",
        parameters: ["owner", "repo", "pull_number"],
      },
      {
        name: "create_pull_request",
        description: "Create a new pull request",
        parameters: ["owner", "repo", "title", "head", "base", "body"],
      },
      {
        name: "update_pull_request",
        description: "Update an existing pull request",
        parameters: ["owner", "repo", "pull_number", "title", "body", "state"],
      },
      {
        name: "list_pull_requests",
        description: "List pull requests in a repository",
        parameters: ["owner", "repo", "state", "page", "per_page"],
      },
      {
        name: "merge_pull_request",
        description: "Merge a pull request",
        parameters: [
          "owner",
          "repo",
          "pull_number",
          "commit_title",
          "commit_message",
          "merge_method",
        ],
      },
      {
        name: "search_pull_requests",
        description: "Search for pull requests",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },
      {
        name: "get_pull_request_files",
        description: "List files changed in a pull request",
        parameters: ["owner", "repo", "pull_number", "page", "per_page"],
      },
      {
        name: "get_pull_request_status",
        description: "Get the merge status of a pull request",
        parameters: ["owner", "repo", "pull_number"],
      },
      {
        name: "update_pull_request_branch",
        description: "Update a pull request branch",
        parameters: ["owner", "repo", "pull_number"],
      },
      {
        name: "get_pull_request_review_comments",
        description: "List review comments on a pull request",
        parameters: ["owner", "repo", "pull_number", "page", "per_page"],
      },
      {
        name: "get_pull_request_reviews",
        description: "List reviews on a pull request",
        parameters: ["owner", "repo", "pull_number", "page", "per_page"],
      },
      {
        name: "create_and_submit_pull_request_review",
        description: "Create and submit a pull request review",
        parameters: [
          "owner",
          "repo",
          "pull_number",
          "body",
          "event",
          "comments",
        ],
      },
      {
        name: "create_pending_pull_request_review",
        description: "Create a pending pull request review",
        parameters: ["owner", "repo", "pull_number", "body"],
      },
      {
        name: "add_comment_to_pending_review",
        description: "Add a comment to a pending review",
        parameters: [
          "owner",
          "repo",
          "pull_number",
          "review_id",
          "body",
          "path",
          "line",
        ],
      },
      {
        name: "submit_pending_pull_request_review",
        description: "Submit a pending pull request review",
        parameters: [
          "owner",
          "repo",
          "pull_number",
          "review_id",
          "body",
          "event",
        ],
      },
      {
        name: "delete_pending_pull_request_review",
        description: "Delete a pending pull request review",
        parameters: ["owner", "repo", "pull_number", "review_id"],
      },
      {
        name: "get_pull_request_diff",
        description: "Get the diff for a pull request",
        parameters: ["owner", "repo", "pull_number"],
      },
      {
        name: "request_copilot_review",
        description: "Request a Copilot review on a pull request",
        parameters: ["owner", "repo", "pull_number"],
      },

      // Issues Toolset (13 tools)
      {
        name: "get_issue",
        description: "Get details about an issue",
        parameters: ["owner", "repo", "issue_number"],
      },
      {
        name: "list_issue_types",
        description: "List available issue types for an organization",
        parameters: ["org"],
      },
      {
        name: "add_issue_comment",
        description: "Add a comment to an issue",
        parameters: ["owner", "repo", "issue_number", "body"],
      },
      {
        name: "add_sub_issue",
        description: "Add a sub-issue to an existing issue",
        parameters: ["owner", "repo", "parent_issue", "title", "body"],
      },
      {
        name: "list_sub_issues",
        description: "List sub-issues for a parent issue",
        parameters: ["owner", "repo", "issue_number"],
      },
      {
        name: "remove_sub_issue",
        description: "Remove a sub-issue relationship",
        parameters: ["owner", "repo", "parent_issue", "sub_issue"],
      },
      {
        name: "reprioritize_sub_issue",
        description: "Change the priority of a sub-issue",
        parameters: ["owner", "repo", "issue_number", "priority"],
      },
      {
        name: "search_issues",
        description: "Search for issues across repositories",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },
      {
        name: "create_issue",
        description: "Create a new issue",
        parameters: ["owner", "repo", "title", "body", "assignees", "labels"],
      },
      {
        name: "list_issues",
        description: "List issues in a repository",
        parameters: ["owner", "repo", "state", "labels", "page", "per_page"],
      },
      {
        name: "update_issue",
        description: "Update an existing issue",
        parameters: ["owner", "repo", "issue_number", "title", "body", "state"],
      },
      {
        name: "get_issue_comments",
        description: "List comments on an issue",
        parameters: ["owner", "repo", "issue_number", "page", "per_page"],
      },
      {
        name: "assign_copilot_to_issue",
        description: "Assign GitHub Copilot to help with an issue",
        parameters: ["owner", "repo", "issue_number"],
      },

      // Search Toolset (6 tools)
      {
        name: "search_repositories",
        description: "Search for repositories",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },
      {
        name: "search_code",
        description: "Search for code across repositories",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },
      {
        name: "search_users",
        description: "Search for users",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },
      {
        name: "search_orgs",
        description: "Search for organizations",
        parameters: ["q", "sort", "order", "page", "per_page"],
      },

      // Code Security Toolset (2 tools)
      {
        name: "get_code_scanning_alert",
        description: "Get details about a code scanning alert",
        parameters: ["owner", "repo", "alert_number"],
      },
      {
        name: "list_code_scanning_alerts",
        description: "List code scanning alerts for a repository",
        parameters: ["owner", "repo", "state", "page", "per_page"],
      },

      // Notifications Toolset (6 tools)
      {
        name: "list_notifications",
        description: "List notifications for the authenticated user",
        parameters: ["all", "participating", "page", "per_page"],
      },
      {
        name: "dismiss_notification",
        description: "Mark a notification as read",
        parameters: ["thread_id"],
      },
      {
        name: "mark_all_notifications_read",
        description: "Mark all notifications as read",
        parameters: ["last_read_at"],
      },
      {
        name: "get_notification_details",
        description: "Get details about a notification thread",
        parameters: ["thread_id"],
      },
      {
        name: "manage_notification_subscription",
        description: "Manage subscription to a notification thread",
        parameters: ["thread_id", "subscribed", "ignored"],
      },
      {
        name: "manage_repository_notification_subscription",
        description: "Manage repository notification subscription",
        parameters: ["owner", "repo", "subscribed", "ignored"],
      },

      // Gists Toolset (3 tools)
      {
        name: "list_gists",
        description: "List gists for the authenticated user",
        parameters: ["since", "page", "per_page"],
      },
      {
        name: "create_gist",
        description: "Create a new gist",
        parameters: ["description", "files", "public"],
      },
      {
        name: "update_gist",
        description: "Update an existing gist",
        parameters: ["gist_id", "description", "files"],
      },

      // Discussions Toolset (4 tools)
      {
        name: "list_discussions",
        description: "List discussions in a repository",
        parameters: ["owner", "repo", "category", "page", "per_page"],
      },
      {
        name: "get_discussion",
        description: "Get details about a discussion",
        parameters: ["owner", "repo", "discussion_number"],
      },
      {
        name: "get_discussion_comments",
        description: "List comments on a discussion",
        parameters: ["owner", "repo", "discussion_number", "page", "per_page"],
      },
      {
        name: "list_discussion_categories",
        description: "List discussion categories for a repository",
        parameters: ["owner", "repo"],
      },

      // Context Tools (3 tools)
      {
        name: "get_me",
        description: "Get information about the authenticated user",
        parameters: [],
      },
      {
        name: "get_teams",
        description: "List teams for the authenticated user",
        parameters: ["page", "per_page"],
      },
      {
        name: "get_team_members",
        description: "List members of a team",
        parameters: ["org", "team_slug", "page", "per_page"],
      },

      // Dynamic Tools (3 tools)
      {
        name: "enable_toolset",
        description: "Enable or disable a toolset",
        parameters: ["toolset_name", "enabled"],
      },
      {
        name: "list_available_toolsets",
        description: "List all available toolsets",
        parameters: [],
      },
      {
        name: "get_toolset_tools",
        description: "Get tools available in a specific toolset",
        parameters: ["toolset_name"],
      },

      // Dependabot Toolset (2 tools)
      {
        name: "get_dependabot_alert",
        description: "Get details about a Dependabot alert",
        parameters: ["owner", "repo", "alert_number"],
      },
      {
        name: "list_dependabot_alerts",
        description: "List Dependabot alerts for a repository",
        parameters: ["owner", "repo", "state", "page", "per_page"],
      },

      // Secret Scanning Toolset (2 tools)
      {
        name: "get_secret_scanning_alert",
        description: "Get details about a secret scanning alert",
        parameters: ["owner", "repo", "alert_number"],
      },
      {
        name: "list_secret_scanning_alerts",
        description: "List secret scanning alerts for a repository",
        parameters: ["owner", "repo", "state", "page", "per_page"],
      },

      // Security Advisories Toolset (4 tools)
      {
        name: "list_global_security_advisories",
        description: "List global security advisories",
        parameters: ["ghsa_id", "cve_id", "ecosystem", "page", "per_page"],
      },
      {
        name: "list_repository_security_advisories",
        description: "List security advisories for a repository",
        parameters: ["owner", "repo", "state", "page", "per_page"],
      },
      {
        name: "get_global_security_advisory",
        description: "Get details about a global security advisory",
        parameters: ["ghsa_id"],
      },
      {
        name: "list_org_repository_security_advisories",
        description: "List security advisories for an organization",
        parameters: ["org", "state", "page", "per_page"],
      },
    ],
    setupInstructions: [
      {
        step: 1,
        title: "Install GitHub MCP Server",
        description:
          "Install the official GitHub MCP Server binary or build from source",
        code: `# Option 1: Download pre-built binary
curl -L https://github.com/github/github-mcp-server/releases/latest/download/github-mcp-server-linux -o github-mcp-server
chmod +x github-mcp-server

# Option 2: Build from source
git clone https://github.com/github/github-mcp-server.git
cd github-mcp-server
go build -o github-mcp-server ./cmd/github-mcp-server`,
      },
      {
        step: 2,
        title: "Set Environment Variables",
        description:
          "Configure GitHub Personal Access Token and optional settings",
        code: `# Required: GitHub Personal Access Token
export GITHUB_PERSONAL_ACCESS_TOKEN="your_github_token_here"

# Optional: GitHub Enterprise Server
export GITHUB_HOST="github.your-enterprise.com"

# Optional: Read-only mode
export GITHUB_READ_ONLY=true

# Optional: Specific toolsets (comma-separated)
export GITHUB_TOOLSETS="actions,repos,issues,search"`,
      },
      {
        step: 3,
        title: "Configure Claude Desktop",
        description:
          "Add the GitHub MCP Server to your Claude Desktop configuration",
        code: `{
  "mcpServers": {
    "github": {
      "command": "./github-mcp-server",
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "\${GITHUB_PERSONAL_ACCESS_TOKEN}"
      }
    }
  }
}`,
      },
      {
        step: 4,
        title: "Configure Toolsets (Optional)",
        description: "Enable specific toolsets based on your needs",
        code: `# All toolsets (default)
export GITHUB_TOOLSETS="all"

# Specific toolsets
export GITHUB_TOOLSETS="context,actions,repos,issues,search"

# Available toolsets:
# - context: User and team information
# - actions: GitHub Actions workflows
# - repos: Repository management
# - issues: Issue management
# - pull_requests: Pull request workflows
# - search: Search functionality
# - notifications: Notification management
# - gists: Gist management
# - discussions: GitHub Discussions
# - code_security: Code scanning alerts
# - dependabot: Dependabot alerts
# - secret_scanning: Secret scanning alerts
# - security_advisories: Security advisories`,
      },
    ],
    useCases: [
      "Comprehensive GitHub workflow automation and repository management",
      "Automated pull request creation, review, and merge workflows",
      "Issue tracking and project management with sub-issue hierarchies",
      "Code security monitoring and vulnerability management",
      "GitHub Actions workflow orchestration and CI/CD automation",
      "Team collaboration and notification management",
      "Repository content management and version control operations",
      "Advanced search across repositories, code, and users",
      "Gist management for code snippets and documentation",
      "Community engagement through GitHub Discussions",
      "Enterprise-grade security scanning and compliance",
      "Dependabot integration for automated dependency management",
    ],
    githubUrl: "https://github.com/github/github-mcp-server",
    hostingType: "local",
    isHosted: false,
  },
];
