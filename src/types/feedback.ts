export type FeedbackType = "bug" | "feature" | "suggestion" | "other";
export type FeedbackStatus = "new" | "in-progress" | "resolved" | "closed";
export type FeedbackPriority = "low" | "medium" | "high" | "critical";

export interface Feedback {
  _id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  type: FeedbackType;
  title: string;
  description: string;
  status: FeedbackStatus;
  priority: FeedbackPriority;
  metadata?: {
    browser?: string;
    os?: string;
    url?: string;
    userAgent?: string;
  };
  attachments?: string[]; // URLs to uploaded files
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export interface FeedbackStats {
  total: number;
  byType: Record<FeedbackType, number>;
  byStatus: Record<FeedbackStatus, number>;
  byPriority: Record<FeedbackPriority, number>;
  recentCount: number; // last 7 days
  averageResolutionTime?: number; // in hours
}
