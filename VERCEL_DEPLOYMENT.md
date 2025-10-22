# Vercel Deployment Guide

## Prerequisites
1. Vercel account (free tier works)
2. MongoDB Atlas account (free tier works)
3. GitHub/Google OAuth apps (optional, for authentication)

## Step 1: Prepare MongoDB Atlas

1. Create a free MongoDB Atlas cluster at https://www.mongodb.com/cloud/atlas
2. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
3. Whitelist Vercel IPs or use `0.0.0.0/0` for all IPs

## Step 2: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)

1. Go to https://vercel.com/new
2. Import your GitHub repository: `https://github.com/KirtiJha/fusion-mcp-hub`
3. Configure the following environment variables:

```bash
# Required - Database
MONGODB_URI=mongodb+srv://powerju2012_db_user:8Z8mYE7RVtJEdihL@fusion-mcp-hub.yjnsqwn.mongodb.net/?retryWrites=true&w=majority&appName=fusion-mcp-hub

# Required - NextAuth
NEXTAUTH_SECRET=your-random-secret-here
NEXTAUTH_URL=https://fusion-mcp-hub.vercel.app

# Optional - GitHub OAuth (for authentication)
GITHUB_ID=your-github-oauth-app-id
GITHUB_SECRET=your-github-oauth-app-secret

# Optional - Google OAuth (for authentication)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

4. Click "Deploy"
5. Wait for deployment to complete (~2-3 minutes)

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
cd /Users/kirtijha/Downloads/fusion-mcp-hub-github
vercel --prod

# Follow prompts to set up environment variables
```

## Step 3: Generate NEXTAUTH_SECRET

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## Step 4: Set Up OAuth Apps (Optional)

### GitHub OAuth App
1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - **Application name**: Fusion MCP Hub
   - **Homepage URL**: `https://fusion-mcp-hub.vercel.app`
   - **Authorization callback URL**: `https://fusion-mcp-hub.vercel.app/api/auth/callback/github`
4. Copy Client ID and Client Secret to Vercel environment variables

### Google OAuth App
1. Go to https://console.cloud.google.com/apis/credentials
2. Create OAuth 2.0 Client ID
3. Add authorized redirect URI: `https://fusion-mcp-hub.vercel.app/api/auth/callback/google`
4. Copy Client ID and Client Secret to Vercel environment variables

## Step 5: Configure Custom Domain (Optional)

1. In Vercel dashboard, go to your project settings
2. Click "Domains"
3. Add your custom domain (e.g., `mcp-hub.yourdomain.com`)
4. Follow DNS configuration instructions
5. Update `NEXTAUTH_URL` environment variable to your custom domain

## Step 6: Post-Deployment

1. Visit your deployed app: `https://fusion-mcp-hub.vercel.app`
2. The app will automatically create necessary MongoDB collections
3. (Optional) Run seed data: Set up a seed script or manually add initial data

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Verify all required environment variables are set
- Try running `npm run build` locally first

### Database Connection Issues
- Verify MongoDB URI is correct
- Check MongoDB Atlas IP whitelist
- Ensure database user has read/write permissions

### Authentication Not Working
- Verify OAuth callback URLs match exactly (including https://)
- Check `NEXTAUTH_URL` matches your deployed domain
- Ensure `NEXTAUTH_SECRET` is set

## Performance Optimizations (Already Included)

✅ Automatic HTTP/2 on Vercel
✅ Edge caching for static assets
✅ Image optimization via Next.js Image
✅ Code splitting and tree shaking
✅ Compression enabled

## Monitoring

- View analytics in Vercel dashboard
- Check runtime logs for errors
- Monitor MongoDB Atlas for database performance

## Cost Estimate

**Free Tier (Hobby):**
- Vercel: Free (includes 100GB bandwidth, unlimited deployments)
- MongoDB Atlas: Free (512MB storage, shared CPU)
- Total: **$0/month** ✨

**Pro Tier (if needed later):**
- Vercel Pro: $20/month (includes 1TB bandwidth, better performance)
- MongoDB Atlas: Free tier usually sufficient, or $9/month for upgraded cluster
- Total: ~$20-29/month

---

**Your app is now live and publicly accessible!** 🚀
