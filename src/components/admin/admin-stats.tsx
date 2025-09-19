"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  Calendar,
  BarChart
} from "lucide-react";
import type { ServerSubmissionDocument } from "@/types/community";

interface AdminStatsProps {
  submissions: ServerSubmissionDocument[];
}

export function AdminStats({ submissions }: AdminStatsProps) {
  const stats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status === "pending").length,
    approved: submissions.filter(s => s.status === "approved").length,
    rejected: submissions.filter(s => s.status === "rejected").length,
    needsChanges: submissions.filter(s => s.status === "needs_changes").length,
  };

  const today = new Date();
  const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const recentStats = {
    today: submissions.filter(s => new Date(s.submittedAt) >= new Date(today.toDateString())).length,
    thisWeek: submissions.filter(s => new Date(s.submittedAt) >= thisWeek).length,
    thisMonth: submissions.filter(s => new Date(s.submittedAt) >= thisMonth).length,
  };

  const approvalRate = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Submissions */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">
            Total Submissions
          </CardTitle>
          <Users className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{stats.total}</div>
          <p className="text-xs text-gray-400">
            +{recentStats.thisMonth} this month
          </p>
        </CardContent>
      </Card>

      {/* Pending Review */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">
            Pending Review
          </CardTitle>
          <Clock className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{stats.pending}</div>
          <p className="text-xs text-gray-400">
            Requires attention
          </p>
        </CardContent>
      </Card>

      {/* Approval Rate */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">
            Approval Rate
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{approvalRate}%</div>
          <p className="text-xs text-gray-400">
            {stats.approved} approved
          </p>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">
            This Week
          </CardTitle>
          <Calendar className="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{recentStats.thisWeek}</div>
          <p className="text-xs text-gray-400">
            +{recentStats.today} today
          </p>
        </CardContent>
      </Card>

      {/* Status Breakdown */}
      <Card className="bg-gray-900/50 border-gray-800 md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart className="h-5 w-5 text-blue-500" />
            Status Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-gray-300">Approved</span>
              </div>
              <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                {stats.approved}
              </Badge>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-gray-300">Pending</span>
              </div>
              <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                {stats.pending}
              </Badge>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-gray-300">Needs Changes</span>
              </div>
              <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                {stats.needsChanges}
              </Badge>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-gray-300">Rejected</span>
              </div>
              <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
                {stats.rejected}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}