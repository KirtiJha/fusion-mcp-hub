# LLM Configuration System

## Overview

The LLM Configuration System allows users to configure their preferred LLM provider for Smart Composition instead of relying on hardcoded IBM WatsonX credentials.

## Features

### Supported Providers

1. **OpenAI** - GPT-4, GPT-3.5 Turbo, GPT-4 Turbo
2. **Anthropic** - Claude 3.5 Sonnet, Claude 3 Opus/Sonnet/Haiku
3. **IBM WatsonX** - Mistral, Llama, Granite models
4. **Azure OpenAI** - GPT-4, GPT-3.5 with deployment name

### Security

- API keys are encrypted using AES-256-GCM before storage
- Encryption key derived from `NEXTAUTH_SECRET` or `ENCRYPTION_SECRET`
- Keys are never logged or exposed in API responses
- Test connections validate credentials without saving

### Configuration Storage

- User-specific configurations stored in MongoDB `users` collection
- Schema: `llmConfig` field with type `LLMConfig`
- Falls back to environment variables if no user configuration

## Implementation

### New Files Created

#### 1. `src/types/llm.ts`

- Type definitions for LLM providers
- Provider metadata (icons, models, documentation links)
- Default configurations

#### 2. `src/services/llmService.ts`

- Unified LLM service with factory pattern
- Support for all 4 providers
- Test connection functionality
- Environment variable fallback

#### 3. `src/lib/encryption.ts`

- AES-256-GCM encryption for API keys
- Functions: `encrypt()`, `decrypt()`, `isEncrypted()`
- Format: `iv:encrypted:authTag`

#### 4. `src/app/api/llm-config/route.ts`

- `GET /api/llm-config` - Retrieve user's configuration
- `POST /api/llm-config` - Save configuration with encrypted API key

#### 5. `src/app/api/llm-config/test/route.ts`

- `POST /api/llm-config/test` - Test connection without saving
- Returns success/failure with latency measurement

#### 6. `src/components/settings/LLMConfigManager.tsx`

- Full-featured React component for LLM configuration
- Provider selection with icons
- Dynamic form fields based on provider
- API key show/hide toggle
- Test connection with latency display
- Save configuration

### Modified Files

#### 1. `src/services/workflowAnalysisService.ts`

- Updated `analyzeIntentWithAI()` to accept optional `userId`
- Updated `recommendTools()` to accept optional `userId`
- Fetches user's LLM configuration from database
- Falls back to environment variables or pattern matching

#### 2. `src/app/api/composition/workflow/analyze/route.ts`

- Gets user session from NextAuth
- Passes userId to workflow analysis service

#### 3. `src/app/api/composition/workflow/generate/route.ts`

- Gets user session from NextAuth
- Passes userId to workflow analysis service

#### 4. `src/app/settings/page.tsx`

- Added "AI Configuration" tab with Sparkles icon
- Renders LLMConfigManager component

## Usage

### User Flow

1. User navigates to Settings → AI Configuration
2. Selects preferred LLM provider from dropdown
3. Enters API key and provider-specific fields:
   - **OpenAI**: API Key, Organization ID (optional)
   - **Anthropic**: API Key
   - **WatsonX**: API Key, Project ID, Endpoint URL
   - **Azure OpenAI**: API Key, Endpoint URL, Deployment Name
4. Clicks "Test Connection" to validate credentials
5. Clicks "Save Configuration" to persist settings
6. Smart Composition now uses configured LLM

### Fallback Behavior

- If user has no LLM configured: Check environment variables
- If no environment variables: Use pattern matching instead of AI
- Graceful degradation ensures system always works

### Environment Variables (Optional Defaults)

```bash
# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_ORGANIZATION_ID=org-...

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# WatsonX
WATSONX_API_KEY=...
WATSONX_PROJECT_ID=...
WATSONX_URL=https://us-south.ml.cloud.ibm.com
WATSONX_MODEL_ID=mistralai/mistral-medium-2505

# Azure OpenAI
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=https://...openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_API_VERSION=2024-02-01

# Encryption
ENCRYPTION_SECRET=... # Fallback to NEXTAUTH_SECRET if not set
```

## Provider Icons

- **OpenAI**: `Sparkles` (lucide-react)
- **Anthropic**: `Zap` (lucide-react)
- **WatsonX**: `Cpu` (lucide-react)
- **Azure OpenAI**: `Cloud` (lucide-react)
- **None/Disabled**: `XCircle` (lucide-react)

## API Endpoints

### GET /api/llm-config

Retrieves user's LLM configuration.

- **Authentication**: Required (NextAuth session)
- **Response**: LLM configuration with decrypted API key

### POST /api/llm-config

Saves user's LLM configuration.

- **Authentication**: Required (NextAuth session)
- **Body**: Complete LLM configuration
- **Action**: Encrypts API key before saving to database

### POST /api/llm-config/test

Tests LLM connection without saving.

- **Authentication**: Optional
- **Body**: Complete LLM configuration
- **Response**: Success/failure with latency measurement

## Database Schema

### users collection

```javascript
{
  _id: ObjectId,
  email: string,
  name: string,
  // ... other fields
  llmConfig: {
    provider: "openai" | "anthropic" | "watsonx" | "azure-openai" | "none",
    enabled: boolean,
    model: string,
    apiKey: string, // Encrypted with AES-256-GCM
    endpoint?: string,
    organizationId?: string, // OpenAI
    projectId?: string, // WatsonX
    deploymentName?: string, // Azure
    apiVersion?: string // Azure
  }
}
```

## Benefits

1. **Vendor Agnostic**: Users can choose their preferred LLM provider
2. **Cost Control**: Users use their own API keys
3. **Privacy**: API keys encrypted at rest
4. **Flexibility**: Easy to add new providers
5. **Enterprise Ready**: Supports Azure OpenAI for corporate compliance
6. **Always Available**: Falls back to pattern matching if no LLM configured

## Future Enhancements

- [ ] Support for local LLMs (Ollama, LM Studio)
- [ ] Per-workspace LLM configurations
- [ ] LLM usage tracking and cost estimation
- [ ] Rate limiting per provider
- [ ] Model performance comparison
- [ ] Automatic model selection based on task complexity
- [ ] Support for Google Gemini
- [ ] Support for Cohere
- [ ] Custom model endpoints
