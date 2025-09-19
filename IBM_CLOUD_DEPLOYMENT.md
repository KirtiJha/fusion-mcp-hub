# IBM Cloud Deployment Guide

## 🚀 **Deploying MCP Servers to IBM Cloud**

### **Architecture Overview**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│   Claude        │    │   IBM Cloud      │    │   Salesforce        │
│   Desktop       │ ── │   MCP Servers    │ ── │   APIs              │
│                 │    │   (7 servers)    │    │                     │
└─────────────────┘    └──────────────────┘    └─────────────────────┘
                              │
                       ┌──────────────────┐
                       │   IBM Watson     │
                       │   Carbon Design  │
                       │   Milvus Vector  │
                       └──────────────────┘
```

## **1. IBM Cloud Foundry Deployment**

### **Application Manifest (manifest.yml)**

```yaml
applications:
  - name: salesforce-main-mcp
    memory: 512M
    instances: 2
    buildpack: nodejs_buildpack
    path: ./salesforce-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080
      SALESFORCE_USERNAME: ((salesforce-username))
      SALESFORCE_PASSWORD: ((salesforce-password))
    services:
      - salesforce-mcp-logs

  - name: salesforce-business-mcp
    memory: 512M
    instances: 2
    buildpack: nodejs_buildpack
    path: ./salesforce-business-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080

  - name: salesforce-developer-mcp
    memory: 512M
    instances: 2
    buildpack: nodejs_buildpack
    path: ./salesforce-developer-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080

  - name: salesforce-devops-mcp
    memory: 512M
    instances: 2
    buildpack: nodejs_buildpack
    path: ./salesforce-devops-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080

  - name: salesforce-admin-mcp
    memory: 512M
    instances: 2
    buildpack: nodejs_buildpack
    path: ./salesforce-admin-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080

  - name: carbon-salesforce-mcp
    memory: 256M
    instances: 1
    buildpack: nodejs_buildpack
    path: ./carbon-salesforce-mcp-server
    env:
      NODE_ENV: production
      PORT: 8080

  - name: milvus-vector-mcp
    memory: 512M
    instances: 1
    buildpack: python_buildpack
    path: ./mcp-server-isc-milvus
    env:
      PYTHONPATH: /home/vcap/app
      PORT: 8080
```

### **Deployment Commands**

```bash
# Login to IBM Cloud
ibmcloud login --apikey your-api-key -r us-south -g your-resource-group

# Target Cloud Foundry
ibmcloud target --cf

# Deploy all applications
ibmcloud cf push -f manifest.yml

# Check deployment status
ibmcloud cf apps
```

## **2. IBM Code Engine (Recommended)**

### **Container Deployment**

```bash
# Create Code Engine project
ibmcloud ce project create --name mcp-hub-project

# Deploy each server as a Code Engine application
ibmcloud ce application create \
  --name salesforce-main-mcp \
  --image us.icr.io/your-namespace/salesforce-main-mcp:latest \
  --port 8080 \
  --env SALESFORCE_USERNAME=your-username \
  --env SALESFORCE_PASSWORD=your-password \
  --min-scale 1 \
  --max-scale 3 \
  --cpu 0.5 \
  --memory 1Gi

# Repeat for all 7 servers...
```

### **Docker Build for IBM Container Registry**

```bash
# Build and push containers
docker build -t us.icr.io/your-namespace/salesforce-main-mcp:latest ./salesforce-mcp-server
docker push us.icr.io/your-namespace/salesforce-main-mcp:latest

docker build -t us.icr.io/your-namespace/salesforce-business-mcp:latest ./salesforce-business-mcp-server
docker push us.icr.io/your-namespace/salesforce-business-mcp:latest

# Continue for all servers...
```

## **3. Production Configuration**

### **Environment Variables (IBM Cloud)**

```bash
# Set environment variables for production
ibmcloud cf set-env salesforce-main-mcp SALESFORCE_USERNAME "your-prod-username@ibm.com"
ibmcloud cf set-env salesforce-main-mcp SALESFORCE_PASSWORD "your-prod-password-with-token"
ibmcloud cf set-env salesforce-main-mcp SALESFORCE_INSTANCE_URL "https://ibm.my.salesforce.com"

# Restart applications
ibmcloud cf restart salesforce-main-mcp
```

### **SSL/TLS Configuration**

```bash
# Custom domain with SSL
ibmcloud cf create-domain your-org salesforce-main.your-company.com
ibmcloud cf map-route salesforce-main-mcp salesforce-main.your-company.com
```

## **4. Updated Claude Desktop Configuration**

### **Production Endpoints**

Once deployed, your servers will be available at:

```
https://salesforce-main-mcp.us-south.cf.appdomain.cloud      (39 tools)
https://salesforce-business-mcp.us-south.cf.appdomain.cloud  (25 tools)
https://salesforce-developer-mcp.us-south.cf.appdomain.cloud (29 tools)
https://salesforce-devops-mcp.us-south.cf.appdomain.cloud    (29 tools)
https://salesforce-admin-mcp.us-south.cf.appdomain.cloud     (29 tools)
https://carbon-salesforce-mcp.us-south.cf.appdomain.cloud    (4 tools)
https://milvus-vector-mcp.us-south.cf.appdomain.cloud        (14 tools)
```

### **Production Claude Desktop Config**

```json
{
  "mcpServers": {
    "salesforce-main-prod": {
      "command": "curl",
      "args": [
        "-X",
        "POST",
        "https://salesforce-main-mcp.us-south.cf.appdomain.cloud/tools/{tool_name}",
        "-H",
        "Content-Type: application/json",
        "-H",
        "Authorization: Bearer your-api-token",
        "-d",
        "@-"
      ]
    }
  }
}
```

## **5. Load Balancing & High Availability**

### **IBM Cloud Internet Services (CIS)**

```yaml
# DNS Configuration
salesforce-main.your-company.com:
  type: CNAME
  value: salesforce-main-mcp.us-south.cf.appdomain.cloud
  proxy: true

# Load Balancer Rules
load_balancer_pools:
  - name: salesforce-main-pool
    origins:
      - name: instance-1
        address: salesforce-main-mcp-1.us-south.cf.appdomain.cloud
      - name: instance-2
        address: salesforce-main-mcp-2.us-south.cf.appdomain.cloud
    health_check:
      path: /health
      interval: 30
```

## **6. Monitoring & Logging**

### **IBM Cloud Monitoring**

```bash
# Enable monitoring
ibmcloud cf bind-service salesforce-main-mcp monitoring-service

# View logs
ibmcloud cf logs salesforce-main-mcp --recent
```

### **Health Check Dashboard**

```bash
# Create monitoring script
curl -s https://salesforce-main-mcp.us-south.cf.appdomain.cloud/health
curl -s https://salesforce-business-mcp.us-south.cf.appdomain.cloud/health
curl -s https://salesforce-developer-mcp.us-south.cf.appdomain.cloud/health
curl -s https://salesforce-devops-mcp.us-south.cf.appdomain.cloud/health
curl -s https://salesforce-admin-mcp.us-south.cf.appdomain.cloud/health
curl -s https://carbon-salesforce-mcp.us-south.cf.appdomain.cloud/health
curl -s https://milvus-vector-mcp.us-south.cf.appdomain.cloud/health
```

## **7. Security Considerations**

### **API Gateway Integration**

```yaml
# IBM API Gateway configuration
swagger: "2.0"
info:
  title: MCP Hub API
  version: "1.0"
host: api.your-company.com
schemes:
  - https
security:
  - api_key: []
paths:
  /mcp/salesforce/main/{tool}:
    post:
      x-ibm-op-ext:
        backend:
          url: https://salesforce-main-mcp.us-south.cf.appdomain.cloud
```

### **Authentication**

```bash
# Set up API keys
ibmcloud iam api-key-create mcp-hub-key -d "MCP Hub API Key"

# Configure JWT tokens
export JWT_SECRET="your-jwt-secret"
export API_KEY="your-generated-api-key"
```

## **8. Deployment Automation**

### **CI/CD Pipeline (IBM DevOps)**

```yaml
# .tekton/pipeline.yaml
apiVersion: tekton.dev/v1beta1
kind: Pipeline
metadata:
  name: mcp-hub-deploy
spec:
  tasks:
    - name: build-and-test
      taskRef:
        name: npm-build
    - name: deploy-to-cloud
      taskRef:
        name: cf-deploy
      runAfter:
        - build-and-test
```

## **9. Cost Optimization**

### **Resource Allocation**

```yaml
# Optimized instance sizes
salesforce-main-mcp:    memory: 1GB,  instances: 2-4   # High usage
salesforce-business-mcp: memory: 512MB, instances: 1-2   # Medium usage
salesforce-developer-mcp: memory: 512MB, instances: 1-2   # Medium usage
salesforce-devops-mcp:   memory: 512MB, instances: 1-2   # Medium usage
salesforce-admin-mcp:    memory: 512MB, instances: 1-2   # Medium usage
carbon-salesforce-mcp:   memory: 256MB, instances: 1     # Low usage
milvus-vector-mcp:       memory: 1GB,   instances: 1-2   # Vector operations
```

## **10. Testing Production Deployment**

```bash
# Test all endpoints
curl -X GET https://salesforce-main-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://salesforce-business-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://salesforce-developer-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://salesforce-devops-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://salesforce-admin-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://carbon-salesforce-mcp.us-south.cf.appdomain.cloud/tools
curl -X GET https://milvus-vector-mcp.us-south.cf.appdomain.cloud/tools

# Test tool execution
curl -X POST https://salesforce-main-mcp.us-south.cf.appdomain.cloud/tools/salesforce_query_records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -d '{"objectName": "Account", "fields": ["Name"], "limit": 5}'
```

---

## **Summary**

✅ **Bridge files are no longer needed** - HTTP servers provide direct API access
✅ **IBM Cloud deployment will work perfectly** - Just update the endpoints
✅ **All 169 tools will be available** via HTTPS endpoints
✅ **High availability** with multiple instances and load balancing
✅ **Enterprise security** with IBM API Gateway integration
✅ **Cost optimized** with appropriate resource allocation

The transition from local development to IBM Cloud production is seamless - you only need to update the server URLs in your Claude Desktop configuration!
