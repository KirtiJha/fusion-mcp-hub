export interface MCPServer {
  id: string
  name: string
  description: string
  version: string
  language: string
  category: string
  features: string[]
  tools: Tool[]
  setupInstructions: SetupStep[]
  useCases: string[]
  githubUrl?: string
  icon: string
  color: string
}

export interface Tool {
  name: string
  description: string
  parameters: string[]
  example?: string
}

export interface SetupStep {
  step: number
  title: string
  description: string
  code?: string
}

export const mcpServers: MCPServer[] = [
  {
    id: 'salesforce-mcp-server',
    name: 'Salesforce MCP Server',
    description: 'Comprehensive MCP server with 59 specialized tools for complete Salesforce ecosystem management - from data operations to advanced DevOps workflows.',
    version: '1.0.0',
    language: 'TypeScript',
    category: 'Salesforce Management',
    icon: '⚡',
    color: 'from-blue-500 to-indigo-600',
    features: [
      '59 specialized Salesforce tools for complete ecosystem management',
      'Core data operations: SOQL/SOSL queries, CRUD, bulk processing',
      'Object & field management with automated permission handling',
      'Apex development: classes, triggers, anonymous execution, debugging',
      'User management: profiles, permission sets, roles, security analysis',
      'Automation: Flows, Process Builder, Workflow Rules, Approval Processes',
      'DevOps workflows: deployments, change sets, package management, scratch orgs',
      'Analytics & reporting: dashboards, forecasting, Einstein Analytics integration',
      'Real-time integration: Platform Events, Streaming API, external callouts',
      'Security & compliance: audit trails, login forensics, territory management',
      'Content management: files, Chatter, Knowledge articles, email templates',
      'Performance monitoring: error tracking, usage analytics, system health'
    ],
    tools: [
      // Core Data & Object Tools
      {
        name: 'salesforce_search_objects',
        description: 'Search for Salesforce objects by name pattern using wildcards',
        parameters: ['searchPattern'],
        example: 'searchPattern: "Custom*" - finds all custom objects starting with "Custom"'
      },
      {
        name: 'salesforce_describe_object',
        description: 'Get detailed metadata about a Salesforce object including fields, relationships',
        parameters: ['objectName'],
        example: 'objectName: "Account" - returns all fields, relationships, and object properties'
      },
      {
        name: 'salesforce_query_records',
        description: 'Query records from any Salesforce object using SOQL with relationship support',
        parameters: ['objectName', 'fields', 'whereClause?', 'orderBy?', 'limit?'],
        example: 'Query Accounts with Contacts: fields: ["Name", "(SELECT FirstName, LastName FROM Contacts)"]'
      },
      {
        name: 'salesforce_aggregate_query',
        description: 'Execute aggregate SOQL queries with GROUP BY, COUNT, SUM, AVG functions',
        parameters: ['objectName', 'selectFields', 'groupByFields', 'whereClause?', 'havingClause?', 'orderBy?', 'limit?'],
        example: 'Count opportunities by stage: selectFields: ["COUNT(Id)", "StageName"], groupByFields: ["StageName"]'
      },
      {
        name: 'salesforce_dml_records',
        description: 'Perform CRUD operations (insert, update, delete, upsert) on Salesforce records',
        parameters: ['operation', 'objectName', 'records', 'externalIdField?'],
        example: 'Insert new accounts: operation: "insert", records: [{"Name": "Test Corp", "Industry": "Technology"}]'
      },
      {
        name: 'salesforce_manage_object',
        description: 'Create, update, or delete custom Salesforce objects',
        parameters: ['operation', 'objectName', 'label?', 'pluralLabel?', 'description?', 'properties?'],
        example: 'Create custom object: operation: "create", objectName: "CustomProduct__c", label: "Custom Product"'
      },
      {
        name: 'salesforce_manage_field',
        description: 'Create, modify, or delete custom fields on Salesforce objects with auto-permissions',
        parameters: ['operation', 'objectName', 'fieldName', 'fieldType?', 'properties?', 'grantAccessTo?'],
        example: 'Create picklist: operation: "create", fieldType: "Picklist", properties: {"values": ["Option1", "Option2"]}'
      },
      {
        name: 'salesforce_manage_field_permissions',
        description: 'Manage field-level security permissions for profiles and permission sets',
        parameters: ['operation', 'objectName', 'fieldName', 'profilesOrPermSets', 'permissions'],
        example: 'Grant read access: operation: "grant", permissions: {"readable": true, "editable": false}'
      },
      {
        name: 'salesforce_search_all',
        description: 'Perform SOSL searches across multiple Salesforce objects simultaneously',
        parameters: ['searchTerm', 'objectTypes?', 'fields?', 'whereClause?', 'limit?'],
        example: 'Search for "John" across Contacts and Leads: objectTypes: ["Contact", "Lead"]'
      },
      
      // Apex Development Tools
      {
        name: 'salesforce_read_apex',
        description: 'Retrieve existing Apex classes with metadata and dependencies',
        parameters: ['operation', 'className?', 'namespacePrefix?'],
        example: 'Get specific class: operation: "get_class", className: "AccountTriggerHandler"'
      },
      {
        name: 'salesforce_write_apex',
        description: 'Create, update, or delete Apex classes with validation',
        parameters: ['operation', 'className', 'body?', 'apiVersion?'],
        example: 'Create new class: operation: "create", body: "public class MyClass { ... }"'
      },
      {
        name: 'salesforce_read_apex_trigger',
        description: 'Retrieve Apex triggers with their associated objects and events',
        parameters: ['operation', 'triggerName?', 'sobjectType?'],
        example: 'Get Account triggers: operation: "list_triggers", sobjectType: "Account"'
      },
      {
        name: 'salesforce_write_apex_trigger',
        description: 'Create, update, or delete Apex triggers with event configuration',
        parameters: ['operation', 'triggerName', 'sobjectType?', 'body?', 'events?', 'apiVersion?'],
        example: 'Create trigger: operation: "create", events: ["before insert", "before update"]'
      },
      {
        name: 'salesforce_execute_anonymous',
        description: 'Execute Apex code snippets in anonymous context for testing and data operations',
        parameters: ['apexCode', 'logLevel?'],
        example: 'Run script: apexCode: "System.debug(\'Hello World\'); List<Account> accts = [SELECT Id FROM Account LIMIT 5];"'
      },
      {
        name: 'salesforce_manage_debug_logs',
        description: 'Enable, disable, and retrieve debug logs for specific users with detailed analysis',
        parameters: ['operation', 'userId?', 'logLevel?', 'duration?'],
        example: 'Enable debug: operation: "enable", userId: "005...", logLevel: "DEBUG", duration: 30'
      },
      
      // User Management & Security Tools
      {
        name: 'salesforce_manage_users',
        description: 'Create, update, deactivate users and reset passwords with profile assignment',
        parameters: ['operation', 'userDetails?', 'userId?', 'profileId?', 'roleId?'],
        example: 'Create user: operation: "create", userDetails: {"Username": "test@company.com", "Email": "test@company.com"}'
      },
      {
        name: 'salesforce_manage_profiles',
        description: 'Create, modify user profiles and manage object-level permissions',
        parameters: ['operation', 'profileName?', 'profileId?', 'permissions?'],
        example: 'Create profile: operation: "create", profileName: "Sales Manager", permissions: {"Account": {"create": true}}'
      },
      {
        name: 'salesforce_manage_permission_sets',
        description: 'Create, assign, and manage permission sets for granular access control',
        parameters: ['operation', 'permissionSetName?', 'userId?', 'permissions?'],
        example: 'Assign permission set: operation: "assign", permissionSetName: "Advanced_User", userId: "005..."'
      },
      {
        name: 'salesforce_manage_roles',
        description: 'Create, modify organizational roles and manage role hierarchy',
        parameters: ['operation', 'roleName?', 'roleId?', 'parentRoleId?', 'properties?'],
        example: 'Create role: operation: "create", roleName: "Regional Manager", parentRoleId: "00E..."'
      },
      {
        name: 'salesforce_view_user_permissions',
        description: 'Analyze effective permissions for users including object and field-level access',
        parameters: ['operation', 'userId?', 'objectName?', 'includeFieldAccess?'],
        example: 'Check user permissions: operation: "analyze_user", userId: "005...", includeFieldAccess: true'
      },
      
      // Data Management Tools
      {
        name: 'salesforce_bulk_operations',
        description: 'Handle large datasets efficiently using Salesforce Bulk API with batch processing',
        parameters: ['operation', 'objectName', 'data?', 'batchSize?', 'externalIdField?'],
        example: 'Bulk insert: operation: "bulk_insert", objectName: "Contact", batchSize: 1000'
      },
      {
        name: 'salesforce_data_export',
        description: 'Export Salesforce data in multiple formats (CSV, JSON, Excel) with filtering',
        parameters: ['operation', 'objectName?', 'fields?', 'format?', 'whereClause?', 'includeRelationships?'],
        example: 'Export accounts: operation: "export_records", format: "CSV", fields: ["Name", "Industry"]'
      },
      {
        name: 'salesforce_data_import',
        description: 'Import data from CSV/JSON files with validation and error handling',
        parameters: ['operation', 'objectName?', 'filePath?', 'format?', 'mappings?', 'validateOnly?'],
        example: 'Import CSV: operation: "import_csv", objectName: "Account", mappings: {"Name": "Company Name"}'
      },
      {
        name: 'salesforce_manage_duplicates',
        description: 'Find, merge, and manage duplicate records with advanced matching rules',
        parameters: ['operation', 'objectName?', 'matchingRules?', 'mergeOptions?'],
        example: 'Find duplicates: operation: "find_duplicates", objectName: "Contact", matchingRules: ["Email", "Phone"]'
      },
      {
        name: 'salesforce_data_backup',
        description: 'Create full or incremental backups with scheduling and restoration capabilities',
        parameters: ['operation', 'backupType?', 'objects?', 'scheduleFrequency?', 'retentionDays?'],
        example: 'Full backup: operation: "create_backup", backupType: "full", objects: ["Account", "Contact"]'
      },
      
      // Organization Management Tools
      {
        name: 'salesforce_org_limits',
        description: 'Monitor API usage, storage limits, and organization capacity with alerts',
        parameters: ['operation', 'limitName?', 'showPercentage?', 'warningThreshold?'],
        example: 'Check API limits: operation: "api_limits", showPercentage: true, warningThreshold: 80'
      },
      {
        name: 'salesforce_manage_sandboxes',
        description: 'Create, refresh, and manage sandbox environments for development and testing',
        parameters: ['operation', 'sandboxName?', 'sandboxType?', 'sourceId?', 'autoActivate?'],
        example: 'Create sandbox: operation: "create", sandboxName: "DevTest", sandboxType: "Developer"'
      },
      
      // Workflow & Automation Tools
      {
        name: 'salesforce_manage_flows',
        description: 'Create, activate, deactivate, and analyze Salesforce Flows with version control',
        parameters: ['operation', 'flowName?', 'flowId?', 'flowDefinition?', 'activate?'],
        example: 'Activate flow: operation: "activate", flowName: "Account_Update_Flow"'
      },
      {
        name: 'salesforce_manage_workflow_rules',
        description: 'Create and manage workflow rules with field updates and email alerts',
        parameters: ['operation', 'ruleName?', 'objectName?', 'criteria?', 'actions?'],
        example: 'Create rule: operation: "create", objectName: "Opportunity", criteria: "ISCHANGED(StageName)"'
      },
      {
        name: 'salesforce_manage_process_builder',
        description: 'Manage Process Builder processes with criteria and action configuration',
        parameters: ['operation', 'processName?', 'objectName?', 'criteria?', 'actions?', 'isActive?'],
        example: 'Create process: operation: "create", objectName: "Lead", criteria: "Status = \'New\'"'
      },
      {
        name: 'salesforce_manage_approval_processes',
        description: 'Configure approval processes with steps, criteria, and routing rules',
        parameters: ['operation', 'processName?', 'objectName?', 'approvalSteps?', 'entryConditions?'],
        example: 'List processes: operation: "list", objectName: "Opportunity"'
      },
      {
        name: 'salesforce_view_automation_status',
        description: 'Monitor running processes, failed automation, and performance statistics',
        parameters: ['operation', 'objectName?', 'processType?', 'timeFrame?', 'includeErrors?'],
        example: 'Check failures: operation: "failed_processes", timeFrame: "last_24_hours", includeErrors: true'
      },
      
      // Communication & Content Tools
      {
        name: 'salesforce_send_emails',
        description: 'Send individual or mass emails using templates with tracking and delivery confirmation',
        parameters: ['operation', 'templateId?', 'recipientIds?', 'subject?', 'body?', 'trackOpens?'],
        example: 'Send template email: operation: "send_template", templateId: "00X...", recipientIds: ["003..."]'
      },
      {
        name: 'salesforce_manage_email_templates',
        description: 'Create, update, and organize email templates with merge fields and attachments',
        parameters: ['operation', 'templateName?', 'templateId?', 'templateType?', 'subject?', 'body?'],
        example: 'Create template: operation: "create", templateType: "html", subject: "Welcome {!Contact.FirstName}"'
      },
      {
        name: 'salesforce_file_management',
        description: 'Upload, download, delete, and share files with folder organization and permissions',
        parameters: ['operation', 'fileId?', 'fileName?', 'filePath?', 'folderId?', 'shareWithIds?'],
        example: 'Upload file: operation: "upload", fileName: "proposal.pdf", folderId: "00l..."'
      },
      {
        name: 'salesforce_chatter_posts',
        description: 'Create posts, manage feeds, and handle Chatter groups with mentions and hashtags',
        parameters: ['operation', 'postText?', 'feedId?', 'groupId?', 'mentionIds?', 'attachments?'],
        example: 'Create post: operation: "create_post", postText: "Project update #milestone", feedId: "0D5..."'
      },
      {
        name: 'salesforce_knowledge_articles',
        description: 'Create, update, publish, and archive knowledge articles with categories and versions',
        parameters: ['operation', 'articleId?', 'title?', 'content?', 'articleType?', 'publishStatus?'],
        example: 'Publish article: operation: "publish", articleId: "kA0...", publishStatus: "Online"'
      },
      
      // Development & DevOps Tools
      {
        name: 'salesforce_test_execution',
        description: 'Run Apex tests, view code coverage, and analyze test results with detailed reporting',
        parameters: ['operation', 'testClasses?', 'testMethods?', 'includeCodeCoverage?', 'suiteName?'],
        example: 'Run specific tests: operation: "run_tests", testClasses: ["AccountTest", "ContactTest"]'
      },
      {
        name: 'salesforce_package_management',
        description: 'Create, install, and manage packages with dependencies and version control',
        parameters: ['operation', 'packageName?', 'packageId?', 'version?', 'installOptions?'],
        example: 'Install package: operation: "install", packageId: "04t...", installOptions: {"upgradeType": "DeprecateOnly"}'
      },
      {
        name: 'salesforce_static_analysis',
        description: 'Perform code quality checks on Apex classes and triggers with rule configuration',
        parameters: ['operation', 'targetFiles?', 'ruleSet?', 'outputFormat?', 'severityLevel?'],
        example: 'Analyze code: operation: "analyze", targetFiles: ["AccountHandler.cls"], ruleSet: "security"'
      },
      {
        name: 'salesforce_scratch_orgs',
        description: 'Create, delete, and manage scratch orgs for development with feature configuration',
        parameters: ['operation', 'configFile?', 'alias?', 'durationDays?', 'features?'],
        example: 'Create scratch org: operation: "create", alias: "feature-dev", durationDays: 7'
      },
      {
        name: 'salesforce_deployment_status',
        description: 'Monitor deployment operations with validation, rollback, and progress tracking',
        parameters: ['operation', 'deploymentId?', 'validateOnly?', 'rollbackOnError?', 'includeDetails?'],
        example: 'Check deployment: operation: "check_status", deploymentId: "0Af...", includeDetails: true'
      },
      {
        name: 'salesforce_change_sets',
        description: 'Create, deploy, and validate change sets for configuration deployment between orgs',
        parameters: ['operation', 'changeSetName?', 'components?', 'targetOrg?', 'deploymentOptions?'],
        example: 'Create changeset: operation: "create", changeSetName: "Q1_Updates", components: [{"type": "ApexClass", "name": "MyClass"}]'
      },
      
      // Security & Integration Tools
      {
        name: 'salesforce_connected_apps',
        description: 'Manage OAuth configurations and security settings for connected applications',
        parameters: ['operation', 'appName?', 'appId?', 'oauthConfig?', 'ipRanges?'],
        example: 'Create app: operation: "create", appName: "Mobile App", oauthConfig: {"scopes": ["full", "refresh_token"]}'
      },
      {
        name: 'salesforce_audit_trail',
        description: 'Access setup changes, login history, and data modification logs with filtering',
        parameters: ['operation', 'startDate?', 'endDate?', 'userId?', 'action?', 'objectType?'],
        example: 'Get setup changes: operation: "setup_audit", startDate: "2023-01-01", action: "FieldCreate"'
      },
      {
        name: 'salesforce_login_forensics',
        description: 'Analyze login patterns, detect security anomalies, and monitor authentication events',
        parameters: ['operation', 'userId?', 'timeFrame?', 'includeFailures?', 'analyzePatterns?'],
        example: 'Analyze logins: operation: "analyze_patterns", timeFrame: "last_week", includeFailures: true'
      },
      
      // Analytics & Reporting Tools
      {
        name: 'salesforce_analytics_queries',
        description: 'Execute advanced analytical queries using Einstein Analytics with dataset integration',
        parameters: ['operation', 'query?', 'datasetId?', 'measures?', 'dimensions?', 'filters?'],
        example: 'Run analytics: operation: "execute_saql", query: "q = load \"Opportunities\"; q = group q by \'Stage\';"'
      },
      {
        name: 'salesforce_usage_analytics',
        description: 'Analyze user adoption, feature utilization, and system performance metrics',
        parameters: ['operation', 'metricType?', 'timeFrame?', 'userIds?', 'includeDetails?'],
        example: 'User adoption: operation: "user_adoption", timeFrame: "last_month", includeDetails: true'
      },
      {
        name: 'salesforce_manage_reports',
        description: 'Create, modify, and execute reports with filters, grouping, and scheduling',
        parameters: ['operation', 'reportName?', 'reportId?', 'reportType?', 'filters?', 'schedule?'],
        example: 'Create report: operation: "create", reportName: "Monthly Sales", reportType: "Opportunity"'
      },
      {
        name: 'salesforce_manage_dashboards',
        description: 'Build and manage dashboards with components, filters, and real-time data',
        parameters: ['operation', 'dashboardName?', 'dashboardId?', 'components?', 'filters?', 'refreshFrequency?'],
        example: 'Create dashboard: operation: "create", dashboardName: "Sales Overview", components: [{"type": "chart", "reportId": "00O..."}]'
      },
      {
        name: 'salesforce_forecasting',
        description: 'Manage sales forecasts, territory planning, and predictive analytics',
        parameters: ['operation', 'forecastType?', 'period?', 'territoryId?', 'includeHierarchy?'],
        example: 'Get forecast: operation: "get_forecast", forecastType: "Opportunity", period: "2023-Q4"'
      },
      {
        name: 'salesforce_price_books',
        description: 'Create and manage standard and custom price books with product pricing optimization',
        parameters: ['operation', 'priceBookName?', 'priceBookId?', 'products?', 'isStandard?'],
        example: 'Create pricebook: operation: "create", priceBookName: "Enterprise Pricing", isStandard: false'
      },
      
      // Integration & External System Tools
      {
        name: 'salesforce_rest_callouts',
        description: 'Manage REST API integrations with external systems, test endpoints, and handle responses',
        parameters: ['operation', 'endpoint?', 'method?', 'headers?', 'body?', 'namedCredential?'],
        example: 'Test API: operation: "test_endpoint", endpoint: "https://api.example.com/data", method: "GET"'
      },
      {
        name: 'salesforce_soap_callouts',
        description: 'Handle SOAP web service integrations with WSDL parsing and request building',
        parameters: ['operation', 'wsdlUrl?', 'serviceMethod?', 'parameters?', 'namedCredential?'],
        example: 'Call SOAP service: operation: "call_service", serviceMethod: "GetCustomerData", parameters: {"customerId": "12345"}'
      },
      {
        name: 'salesforce_platform_events',
        description: 'Publish and manage platform events for real-time integration with event bus monitoring',
        parameters: ['operation', 'eventType?', 'eventData?', 'channel?', 'replayId?'],
        example: 'Publish event: operation: "publish_event", eventType: "Order_Created__e", eventData: {"OrderId": "801..."}'
      },
      {
        name: 'salesforce_streaming_api',
        description: 'Set up real-time data integration through PushTopics and Change Data Capture',
        parameters: ['operation', 'pushTopicName?', 'query?', 'eventType?', 'channelName?'],
        example: 'Create pushtopic: operation: "create_pushtopic", pushTopicName: "AccountUpdates", query: "SELECT Id, Name FROM Account"'
      },
      {
        name: 'salesforce_heroku_connect',
        description: 'Configure bi-directional data synchronization between Salesforce and PostgreSQL',
        parameters: ['operation', 'connectionName?', 'mappings?', 'syncDirection?', 'frequency?'],
        example: 'Create sync: operation: "create_mapping", syncDirection: "bidirectional", mappings: [{"sfObject": "Account", "pgTable": "accounts"}]'
      },
      
      // Monitoring & Performance Tools
      {
        name: 'salesforce_performance_monitoring',
        description: 'Monitor system performance, API usage patterns, and identify bottlenecks',
        parameters: ['operation', 'metricType?', 'timeFrame?', 'includeDetails?', 'thresholds?'],
        example: 'Check performance: operation: "system_health", timeFrame: "last_hour", includeDetails: true'
      },
      {
        name: 'salesforce_error_monitoring',
        description: 'Track and analyze errors, exceptions, and system issues with trend analysis',
        parameters: ['operation', 'errorType?', 'timeFrame?', 'severity?', 'includeStackTrace?'],
        example: 'Get recent errors: operation: "recent_errors", timeFrame: "last_24_hours", severity: "high"'
      },
      
      // Business Process Tools
      {
        name: 'salesforce_territory_management',
        description: 'Manage territory assignments, rules, and user access with hierarchy support',
        parameters: ['operation', 'territoryName?', 'territoryId?', 'assignmentRules?', 'userIds?'],
        example: 'Create territory: operation: "create", territoryName: "West Coast Sales", assignmentRules: [{"field": "BillingState", "value": "CA,OR,WA"}]'
      },
      {
        name: 'salesforce_case_escalation',
        description: 'Configure case escalation rules, manage SLA compliance, and automate routing',
        parameters: ['operation', 'escalationRule?', 'caseId?', 'escalationLevel?', 'notifyUsers?'],
        example: 'Create rule: operation: "create_rule", escalationRule: {"criteria": "Priority = \'High\'", "escalateAfterHours": 4}'
      }
    ],
    setupInstructions: [
      {
        step: 1,
        title: 'Install Node.js Dependencies',
        description: 'Install the MCP server package and dependencies',
        code: 'npm install @kirtijha/salesforce-mcp-server'
      },
      {
        step: 2,
        title: 'Configure Salesforce Connection',
        description: 'Set up environment variables for Salesforce authentication',
        code: 'export SALESFORCE_USERNAME="your_username"\nexport SALESFORCE_PASSWORD="your_password_and_security_token"\nexport SALESFORCE_INSTANCE_URL="https://your-domain.salesforce.com"'
      },
      {
        step: 3,
        title: 'Build and Start Server',
        description: 'Compile TypeScript and start the MCP server',
        code: 'npm run build && npm start'
      },
      {
        step: 4,
        title: 'Test Connection',
        description: 'Verify the server is working with a simple query',
        code: 'Test with: salesforce_query_records to fetch sample data'
      }
    ],
    useCases: [
      'Enterprise data migration and synchronization across systems',
      'Automated user provisioning and security management at scale',
      'Custom object and field creation with permission automation',
      'Apex development lifecycle: coding, testing, deployment, debugging',
      'Bulk data operations: imports, exports, cleansing, deduplication',
      'DevOps automation: CI/CD pipelines, change set management, deployments',
      'Real-time integration: event-driven architecture, external API connectivity',
      'Analytics automation: report generation, dashboard creation, forecasting',
      'Security compliance: audit trail analysis, permission reviews, territory management',
      'Content management: document workflows, Knowledge base automation, email campaigns',
      'Performance optimization: error monitoring, usage analytics, system health checks',
      'Business process automation: approval workflows, case escalation, lead management'
    ],
    githubUrl: 'https://github.com/kirtijha/salesforce-mcp-server'
  },
  {
    id: 'carbon-salesforce-mcp',
    name: 'Carbon for Salesforce MCP Server',
    description: 'TypeScript-based MCP server providing access to Carbon repository data and Salesforce component information.',
    version: '1.0.0',
    language: 'TypeScript',
    category: 'Data Access',
    icon: '📚',
    color: 'from-green-500 to-teal-600',
    features: [
      'Carbon repository integration',
      'File and directory browsing',
      'Component metadata access',
      'GitHub API integration',
      'Search capabilities across repositories'
    ],
    tools: [
      {
        name: 'getFile',
        description: 'Retrieve content of specific files from Carbon repository',
        parameters: ['filePath', 'repository', 'branch'],
        example: 'getFile("src/components/Button.tsx", "carbon-main", "main")'
      },
      {
        name: 'listDirectory',
        description: 'List contents of directories in Carbon repository',
        parameters: ['directoryPath', 'recursive', 'filter'],
        example: 'listDirectory("src/components", true, "*.tsx")'
      },
      {
        name: 'searchFiles',
        description: 'Search for files and content across Carbon repository',
        parameters: ['query', 'fileTypes', 'scope'],
        example: 'searchFiles("Button component", [".tsx", ".ts"], "components")'
      },
      {
        name: 'getRepositoryInfo',
        description: 'Get metadata and information about Carbon repository',
        parameters: ['repository', 'includeStats'],
        example: 'getRepositoryInfo("carbon-main", true)'
      }
    ],
    setupInstructions: [
      {
        step: 1,
        title: 'Install Node.js Dependencies',
        description: 'Install required npm packages',
        code: 'npm install'
      },
      {
        step: 2,
        title: 'Configure TypeScript',
        description: 'Ensure TypeScript configuration is properly set up',
        code: 'npx tsc --init'
      },
      {
        step: 3,
        title: 'Set Environment Variables',
        description: 'Configure GitHub API tokens and repository access'
      },
      {
        step: 4,
        title: 'Build and Start Server',
        description: 'Compile TypeScript and start the MCP server',
        code: 'npm run build && npm start'
      }
    ],
    useCases: [
      'Access Carbon design system components',
      'Retrieve component documentation',
      'Search for implementation patterns',
      'Component metadata analysis',
      'Design system consistency checks'
    ],
    githubUrl: 'https://github.com/your-org/carbon-salesforce-mcp-server'
  },
  {
    id: 'milvus-mcp-server',
    name: 'Milvus MCP Server',
    description: 'Advanced Python-based MCP server for vector database operations with 17 specialized tools for semantic search, RAG workflows, and AI-powered code discovery.',
    version: '1.0.0',
    language: 'Python',
    category: 'Vector Database',
    icon: '🔍',
    color: 'from-blue-500 to-cyan-600',
    features: [
      '17 specialized vector database tools for comprehensive collection management',
      'Multi-collection search with intelligent result merging strategies',
      'Advanced expression filtering for precise code targeting and pattern matching',
      'Batch search operations with concurrency control and timeout protection',
      'Hybrid search combining text (BM25) and vector similarity with RRF ranking',
      'Vector similarity search using COSINE, L2, and IP distance metrics',
      'Collection lifecycle management: create, load, release, and delete operations',
      'Real-time data insertion and deletion with filter-based entity management',
      'Database switching and multi-tenant support for organized data access',
      'RAG-optimized tools for semantic code discovery and pattern analysis',
      'Production-ready error handling with detailed diagnostics and recovery',
      'Salesforce code search optimization with 768-dimensional embeddings'
    ],
    tools: [
      // Core Search & Retrieval Tools
      {
        name: 'milvus_multi_collection_search',
        description: 'Search across multiple collections simultaneously with unified result merging for comprehensive code discovery',
        parameters: ['query', 'collections', 'top_k?', 'merge_strategy?'],
        example: 'Search across code types: query: "authentication logic", collections: ["apex_code", "apex_test_code"], merge_strategy: "interleaved"'
      },
      {
        name: 'milvus_expression_filter_search',
        description: 'Advanced Milvus expression filtering for precise code targeting with complex filter expressions',
        parameters: ['collection_name', 'query', 'filter_expression', 'top_k?', 'include_metadata?'],
        example: 'Find specific patterns: filter_expression: \'text like "%AccountService%"\', collection_name: "apex_code"'
      },
      {
        name: 'milvus_batch_search',
        description: 'Execute multiple search operations concurrently with timeout protection and error recovery',
        parameters: ['queries', 'max_concurrent?', 'timeout_seconds?', 'return_aggregated?'],
        example: 'Bulk search: queries: [{"query": "auth", "collection": "apex_code"}, {"query": "test", "collection": "test_code"}]'
      },
      {
        name: 'milvus_vector_search',
        description: 'Perform vector similarity search using embeddings with configurable distance metrics',
        parameters: ['collection_name', 'vector', 'vector_field?', 'limit?', 'output_fields?', 'metric_type?', 'filter_expr?'],
        example: 'Semantic search: vector: [0.1, 0.2, ...], metric_type: "COSINE", collection_name: "apex_code"'
      },
      {
        name: 'milvus_hybrid_search',
        description: 'Combine text (BM25) and vector search with RRF ranking for optimal semantic and keyword matching',
        parameters: ['collection_name', 'query_text', 'text_field', 'vector', 'vector_field', 'limit?', 'output_fields?', 'filter_expr?'],
        example: 'Hybrid search: query_text: "user authentication", vector: [768-dim], text_field: "text", vector_field: "vector"'
      },
      {
        name: 'milvus_query',
        description: 'Query collections using filter expressions with field selection and result limiting',
        parameters: ['collection_name', 'filter_expr', 'output_fields?', 'limit?'],
        example: 'Filter query: collection_name: "apex_code", filter_expr: \'pk > 1000\', output_fields: ["text", "pk"]'
      },
      
      // Collection Management Tools
      {
        name: 'milvus_collection_info',
        description: 'Get detailed collection metadata including schema, statistics, and loading status',
        parameters: ['collection_name'],
        example: 'Inspect collection: collection_name: "apex_code" - returns schema, stats, and metadata'
      },
      {
        name: 'milvus_create_collection',
        description: 'Create new collections with custom schema definitions and index configurations',
        parameters: ['collection_name', 'collection_schema', 'index_params?'],
        example: 'Create collection: collection_name: "new_code", collection_schema: {"dimension": 768, "fields": [...]}'
      },
      {
        name: 'milvus_load_collection',
        description: 'Load collections into memory for search operations with replica configuration',
        parameters: ['collection_name', 'replica_number?'],
        example: 'Load for search: collection_name: "apex_code", replica_number: 1'
      },
      {
        name: 'milvus_release_collection',
        description: 'Release collections from memory to free resources when search operations are not needed',
        parameters: ['collection_name'],
        example: 'Free memory: collection_name: "apex_code" - releases collection from memory'
      },
      
      // Data Management Tools
      {
        name: 'milvus_insert_data',
        description: 'Insert new records into collections with bulk operation support for data migration',
        parameters: ['collection_name', 'data'],
        example: 'Bulk insert: collection_name: "apex_code", data: [{"text": "code snippet", "vector": [...], "pk": 1}]'
      },
      {
        name: 'milvus_delete_entities',
        description: 'Delete entities from collections using filter expressions for data cleanup and management',
        parameters: ['collection_name', 'filter_expr'],
        example: 'Delete old data: collection_name: "apex_code", filter_expr: \'pk < 1000\''
      },
      
      // Database Management Tools
      {
        name: 'milvus_list_databases',
        description: 'List all available databases in the Milvus instance for multi-tenant environments',
        parameters: [],
        example: 'List databases: No parameters required - returns all available databases'
      },
      {
        name: 'milvus_use_database',
        description: 'Switch between different databases for organized data access and multi-tenant support',
        parameters: ['db_name'],
        example: 'Switch database: db_name: "production" - switches active database context'
      }
    ],
    setupInstructions: [
      {
        step: 1,
        title: 'Clone Repository',
        description: 'Get the Milvus MCP server source code',
        code: 'git clone https://github.com/kirtijha/mcp-server-isc-milvus.git\ncd mcp-server-isc-milvus'
      },
      {
        step: 2,
        title: 'Install Dependencies',
        description: 'Install Python dependencies using uv (recommended) or pip',
        code: 'uv sync  # or pip install -r requirements.txt'
      },
      {
        step: 3,
        title: 'Start Milvus Database',
        description: 'Ensure Milvus is running and accessible',
        code: 'docker run -p 19530:19530 -p 9091:9091 milvusdb/milvus:latest'
      },
      {
        step: 4,
        title: 'Configure Connection',
        description: 'Set up database connection environment variables',
        code: 'export MILVUS_URI="http://localhost:19530"\nexport MILVUS_TOKEN="your_token"  # optional\nexport MILVUS_DB="default"'
      },
      {
        step: 5,
        title: 'Run Server',
        description: 'Start the MCP server with connection parameters',
        code: 'python run_server.py --uri http://localhost:19530 --db-name default'
      }
    ],
    useCases: [
      'Semantic code search and discovery across large Salesforce codebases',
      'AI-powered code pattern matching and similarity analysis',
      'Retrieval Augmented Generation (RAG) for intelligent code assistance',
      'Multi-collection code organization with cross-repository search',
      'Vector-based documentation and knowledge base search',
      'Automated code review assistance with similarity detection',
      'Developer productivity enhancement through smart code recommendations',
      'Enterprise code governance with pattern analysis and compliance checking',
      'API documentation search with semantic understanding',
      'Code refactoring assistance through pattern identification',
      'Training data management for AI/ML code generation models',
      'Real-time code search integration for IDE and development tools'
    ],
    githubUrl: 'https://github.com/kirtijha/mcp-server-isc-milvus'
  }
]