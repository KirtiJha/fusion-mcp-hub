# User Authentication for Project Profiles

## Overview

This document describes the implementation of user authentication for Project Profiles in the MCP Hub platform. Similar to custom servers, project profiles are now user-specific, ensuring data isolation and proper access control.

## Features Implemented

### 1. User Data Isolation

- ✅ Each project profile is associated with the user who created it
- ✅ Users can only view and manage their own profiles
- ✅ Automatic filtering by `userId` in all API endpoints

### 2. Enhanced Profile Cards

- ✅ Server count and total tools displayed
- ✅ Environment badges (development/staging/production)
- ✅ Last updated date
- ✅ Delete button with confirmation dialog
- ✅ Improved visual design with hover effects

### 3. API Security

- ✅ Authentication required for all endpoints
- ✅ Ownership verification for GET/DELETE/PATCH operations
- ✅ 401 responses for unauthenticated requests
- ✅ 404 responses for unauthorized access (prevents info leakage)

## Technical Implementation

### Database Schema

The `ProjectProfile` interface now includes user information:

```typescript
export interface ProjectProfile {
  id: string;
  name: string;
  description: string;
  type: ProjectType;
  servers: CompositionServer[];
  workflows: string[];
  environment: "development" | "staging" | "production";
  team: string[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  configFile?: string;
  userId: string; // User who created this profile
  userName?: string; // User's display name
  userEmail?: string; // User's email
}
```

### API Endpoints

#### GET /api/composition/profiles

Fetches all project profiles for the authenticated user.

**Authentication**: Required  
**Response**: Array of profiles filtered by `userId`

```typescript
const collection = await getProjectProfilesCollection();
const profiles = await collection
  .find({ userId: session.user.id })
  .sort({ createdAt: -1 })
  .toArray();
```

#### POST /api/composition/profiles

Creates a new project profile for the authenticated user.

**Authentication**: Required  
**Request Body**:

```json
{
  "name": "My Profile",
  "description": "Profile description",
  "type": "full-stack",
  "servers": [...]
}
```

**Automatic Fields Added**:

- `userId`: From session
- `userName`: From session
- `userEmail`: From session
- `createdAt`: Current timestamp
- `updatedAt`: Current timestamp

#### GET /api/composition/profiles/[id]

Fetches a specific project profile (ownership verified).

**Authentication**: Required  
**Authorization**: Must own the profile  
**Response**: 404 if not found or not owned by user

#### DELETE /api/composition/profiles/[id]

Deletes a project profile (ownership verified).

**Authentication**: Required  
**Authorization**: Must own the profile  
**Response**:

- 200: Success
- 404: Not found or not owned

#### PATCH /api/composition/profiles/[id]

Updates a project profile (ownership verified).

**Authentication**: Required  
**Authorization**: Must own the profile  
**Automatic Fields Updated**:

- `updatedAt`: Current timestamp

### Frontend Components

#### Enhanced Profile Card

The profile card now displays:

1. **Header**

   - Profile name
   - Delete button (🗑️) with hover effect

2. **Stats Grid**

   - Number of servers (blue)
   - Total tools count (purple)

3. **Footer**

   - Environment badge (color-coded)
   - Last updated date
   - Load button

4. **Visual Enhancements**
   - Hover border effect
   - Color-coded environment badges
   - Improved spacing and layout

#### Delete Functionality

```typescript
<Button
  onClick={async () => {
    if (confirm(`Are you sure you want to delete "${profile.name}"?`)) {
      try {
        await profiles.deleteProfile(profile.id);
      } catch {
        alert("Failed to delete profile");
      }
    }
  }}
>
  🗑️
</Button>
```

### React Hook Updates

The `useProjectProfiles` hook now:

1. **Fetches profiles on mount**:

```typescript
useEffect(() => {
  const fetchProfiles = async () => {
    const response = await fetch("/api/composition/profiles");
    const result = await response.json();
    if (result.success) {
      setProfiles(result.data || []);
    }
  };
  fetchProfiles();
}, []);
```

2. **Implements async delete**:

```typescript
const deleteProfile = useCallback(
  async (profileId: string) => {
    const response = await fetch(`/api/composition/profiles/${profileId}`, {
      method: "DELETE",
    });

    if (result.success) {
      setProfiles((prev) => prev.filter((p) => p.id !== profileId));
      if (currentProfile?.id === profileId) {
        setCurrentProfile(null);
      }
    }
  },
  [currentProfile]
);
```

## Database Migration

### Running the Migration

To add indexes for efficient querying:

```bash
node scripts/add-userid-index-profiles.js
```

### Indexes Created

1. **Single field index**: `userId_1`

   - Used for filtering profiles by user
   - Background index creation

2. **Compound index**: `userId_1_createdAt_-1`
   - Used for sorted queries (most recent first)
   - Background index creation

## Security Considerations

### Authentication Flow

1. Every API request extracts the session:

```typescript
const session = await auth();
if (!session?.user?.id) {
  return NextResponse.json(
    { success: false, error: "Authentication required" },
    { status: 401 }
  );
}
```

2. All database queries filter by `userId`:

```typescript
const profile = await collection.findOne({
  id: profileId,
  userId: session.user.id,
});
```

3. Ownership verification prevents unauthorized access:

```typescript
if (!profile) {
  return NextResponse.json(
    { success: false, error: "Project profile not found" },
    { status: 404 }
  );
}
```

### Why 404 Instead of 403?

We return 404 (Not Found) instead of 403 (Forbidden) for unauthorized access to prevent information leakage. This way, attackers cannot determine if a profile ID exists in the system.

## Testing Checklist

- [ ] Unauthenticated users cannot access profiles
- [ ] Users can only see their own profiles
- [ ] Users cannot access other users' profiles by ID
- [ ] Profile creation adds userId automatically
- [ ] Profile deletion verifies ownership
- [ ] Profile updates verify ownership
- [ ] Delete confirmation dialog appears
- [ ] Profile cards display correct information
- [ ] Environment badges are color-coded correctly
- [ ] Last updated date formats correctly

## Migration Path for Existing Data

If you have existing project profiles without `userId`:

```javascript
// Add this to a migration script
const profiles = await collection
  .find({ userId: { $exists: false } })
  .toArray();

for (const profile of profiles) {
  await collection.updateOne(
    { _id: profile._id },
    {
      $set: {
        userId: "system",
        userName: "System",
        updatedAt: new Date(),
      },
    }
  );
}
```

## Files Modified

### Type Definitions

- `src/types/composition.ts`: Added userId, userName, userEmail fields

### Services

- `src/services/compositionService.ts`: Updated createProjectProfile to accept user info

### API Routes

- `src/app/api/composition/profiles/route.ts`: Added GET endpoint with auth, updated POST
- `src/app/api/composition/profiles/[id]/route.ts`: Created with GET/DELETE/PATCH endpoints

### Database

- `src/lib/db/mongodb.ts`: Added getProjectProfilesCollection helper

### React Hooks

- `src/hooks/useComposition.ts`: Added useEffect to fetch profiles, async delete

### UI Components

- `src/app/composition/page.tsx`: Enhanced profile cards with stats and delete button

### Scripts

- `scripts/add-userid-index-profiles.js`: Database migration for indexes

### Documentation

- `docs/user-authentication-project-profiles.md`: This file

## Next Steps

### Recommended Enhancements

1. **Bulk Operations**

   - Select multiple profiles for batch deletion
   - Export/import profiles

2. **Sharing & Collaboration**

   - Share profiles with team members
   - Public profile gallery (opt-in)

3. **Advanced Filtering**

   - Filter by environment
   - Search by name/description
   - Sort by various criteria

4. **Profile Analytics**

   - Track profile usage
   - Most used servers/tools
   - Performance metrics

5. **Version History**
   - Track profile changes over time
   - Ability to revert to previous versions

## Support

For issues or questions about project profile authentication:

1. Check the authentication flow in `src/auth.ts`
2. Verify MongoDB connection and indexes
3. Review API route implementations
4. Test with different user accounts

## Related Documentation

- [User Authentication for Custom Servers](./user-authentication-custom-servers.md)
- [Authentication Guide](./AUTHENTICATION.md)
- [API Documentation](./api-documentation.md)
