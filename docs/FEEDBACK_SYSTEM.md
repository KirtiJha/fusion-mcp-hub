# Feedback System

## Overview
The Fusion MCP Hub now includes a comprehensive feedback system that allows users to submit bug reports, feature requests, suggestions, and general feedback. Admins can view, manage, and analyze all feedback through a dedicated dashboard.

## Features

### For Users
- **Floating Feedback Button**: Always accessible button in the bottom-right corner
- **Easy Submission**: Simple form with type selection (Bug, Feature, Suggestion, Other)
- **Automatic Metadata**: Captures browser, OS, URL, and user agent information
- **Instant Confirmation**: Success message upon submission

### For Admins
- **Dedicated Dashboard**: Located at `/admin/feedback`
- **Real-time Statistics**:
  - Total feedback count
  - Pending items (new + in-progress)
  - Resolution metrics
  - Average resolution time
- **Advanced Filtering**:
  - Filter by status (new, in-progress, resolved, closed)
  - Filter by type (bug, feature, suggestion, other)
  - Filter by priority (low, medium, high, critical)
  - Search by title, description, or user email
- **Feedback Management**:
  - Update status
  - Set priority levels
  - Add internal admin notes
  - Track resolution history
- **Visual Analytics**:
  - Distribution by type
  - Status breakdown
  - Priority distribution
  - Recent activity metrics

## Database Schema

### Feedback Collection
```typescript
{
  userId: string;           // User who submitted
  userEmail: string;        // User's email
  userName: string;         // User's name
  type: "bug" | "feature" | "suggestion" | "other";
  title: string;            // Brief summary
  description: string;      // Detailed description
  status: "new" | "in-progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  metadata: {
    browser?: string;       // Browser name
    os?: string;           // Operating system
    url?: string;          // Page where feedback was submitted
    userAgent?: string;    // Full user agent string
  };
  adminNotes?: string;     // Internal admin notes
  createdAt: Date;         // Submission timestamp
  updatedAt: Date;         // Last update timestamp
  resolvedAt?: Date;       // Resolution timestamp
  resolvedBy?: string;     // Admin who resolved it
}
```

## API Endpoints

### User Endpoints
- `POST /api/feedback` - Submit new feedback
- `GET /api/feedback` - Get user's own feedback

### Admin Endpoints
- `GET /api/feedback/admin` - Get all feedback with filters
- `PATCH /api/feedback/admin` - Update feedback status/priority/notes
- `GET /api/feedback/stats` - Get feedback statistics and analytics

## Access Control
- **Feedback Button**: Available to all authenticated users
- **Submission**: Requires authentication
- **Admin Dashboard**: Restricted to admins only (role=admin or @ibm.com email)

## Usage

### Submitting Feedback
1. Click the blue "Feedback" button in the bottom-right corner
2. Select feedback type
3. Enter title and description
4. Submit

### Managing Feedback (Admin)
1. Navigate to Admin Dashboard
2. Click on "Feedback" tab
3. Use filters to find specific feedback
4. Click on any feedback item to view details
5. Update status, priority, or add notes

## Future Enhancements
- Email notifications for new feedback
- Feedback voting system
- File attachment support
- Feedback categories/tags
- Response templates
- Export functionality
- Integration with issue tracking systems
