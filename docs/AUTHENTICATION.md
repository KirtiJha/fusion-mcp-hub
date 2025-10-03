# Authentication Setup Guide

This guide will help you configure IBM W3 SSO authentication for the Fusion MCP Hub.

## Prerequisites

1. Access to IBM W3ID system
2. IBM GitHub Enterprise account (if using GitHub authentication)
3. MongoDB instance for session storage

## Configuration Steps

### 1. Environment Variables

Copy `.env.example` to `.env` and configure the following authentication variables:

```bash
# Required Authentication Variables
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# IBM W3ID OAuth Configuration
AUTHORIZATION_BASE_URL=https://w3id.sso.ibm.com/isam/oidc/endpoint/default/authorize
TOKEN_URL=https://w3id.sso.ibm.com/isam/oidc/endpoint/default/token
USERINFO_URL=https://w3id.sso.ibm.com/isam/oidc/endpoint/default/userinfo
ISSUER_URL=https://w3id.sso.ibm.com/isam/oidc/endpoint/default
OIDC_CLIENT_ID=your-w3id-client-id
OIDC_CLIENT_SECRET=your-w3id-client-secret
BLUE_GROUP=your-required-blue-group

# GitHub OAuth Configuration (IBM Enterprise)
GITHUB_ID=your-github-app-id
GITHUB_SECRET=your-github-app-secret
GITHUB_URL=https://github.ibm.com
GITHUB_ISC_ORG=your-github-organization

# MongoDB for session storage
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=fusion-mcp-hub
```

### 2. IBM W3ID Application Registration

1. Access IBM W3ID application management
2. Create a new OAuth 2.0 application
3. Configure redirect URIs:
   - `http://localhost:3000/auth/callback/ibmw3id` (development)
   - `https://your-domain.com/auth/callback/ibmw3id` (production)
4. Note the Client ID and Client Secret
5. Configure the required Blue Group for access control

### 3. GitHub Enterprise App (Optional)

If using GitHub authentication:

1. Access IBM GitHub Enterprise
2. Go to Settings → Developer settings → OAuth Apps
3. Create a new OAuth App with:
   - Authorization callback URL: `http://localhost:3000/auth/callback/github`
   - Application name: "Fusion MCP Hub"
4. Note the Client ID and Client Secret
5. Ensure users are members of the specified organization

### 4. Session Storage

The application uses MongoDB to store user sessions:

```bash
# Start MongoDB locally
mongod --dbpath /path/to/your/db

# Or use MongoDB Atlas for cloud hosting
```

### 5. Security Configuration

#### Generate NEXTAUTH_SECRET

```bash
# Generate a secure random secret
openssl rand -base64 32
```

#### Blue Group Configuration

Configure the `BLUE_GROUP` environment variable with the required IBM Blue Group for access control. Only users who are members of this group will be able to authenticate.

## Authentication Flow

1. **Unauthenticated users** see a limited view of the MCP Hub with a login prompt
2. **Sign-in options**:
   - IBM W3ID SSO (primary)
   - IBM GitHub Enterprise (secondary)
3. **Access control** based on:
   - Blue Group membership (for W3ID)
   - Organization membership (for GitHub)
4. **Session management** with configurable expiry

## Protected Routes

The following routes require authentication:

- `/servers/*` - Server management
- `/admin` - Administration panel
- `/community` - Community features
- `/composition` - Smart composition
- `/custom-server` - Custom server management

## Development

### Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

### Testing Authentication

1. Start your local MongoDB instance
2. Configure your `.env` file with valid credentials
3. Visit `http://localhost:3000`
4. Click "Sign In" and test the authentication flow

## Troubleshooting

### Common Issues

1. **"Access Denied" error**: Check Blue Group membership
2. **"Configuration Error"**: Verify environment variables
3. **Session not persisting**: Check MongoDB connection
4. **GitHub org check fails**: Verify organization membership

### Debug Mode

Enable debug mode in development:

```typescript
// In auth.config.ts
const authConfig = {
  debug: process.env.NODE_ENV === "development",
  // ... other config
};
```

## Security Considerations

1. **Always use HTTPS** in production
2. **Secure your MongoDB** instance
3. **Rotate secrets** regularly
4. **Monitor authentication** logs
5. **Keep dependencies** updated

## Production Deployment

1. Update `NEXTAUTH_URL` to your production domain
2. Configure production MongoDB instance
3. Use secure session settings
4. Enable HTTPS/SSL certificates
5. Configure proper CORS settings
