"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Users,
  Zap,
  ArrowRight,
  Play,
  Heart,
  Edit,
  Trash2,
} from "lucide-react";
import { WorkflowTemplate } from "@/types/composition";
import { Session } from "next-auth";

interface WorkflowTemplateCardProps {
  template: WorkflowTemplate;
  index: number;
  onSelect: (template: WorkflowTemplate) => void;
  onPreview: (template: WorkflowTemplate) => void;
  onFavorite?: (templateId: string) => void;
  isFavorited?: boolean;
  session?: Session | null;
  onEdit?: (template: WorkflowTemplate) => void;
  onDelete?: (template: WorkflowTemplate) => void;
}

export function WorkflowTemplateCard({
  template,
  index,
  onSelect,
  onPreview,
  onFavorite,
  isFavorited = false,
  session,
  onEdit,
  onDelete,
}: WorkflowTemplateCardProps) {
  const complexityColor = {
    beginner: "bg-green-500/20 text-green-300 border-green-500/30",
    intermediate: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    advanced: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  // Check if current user is the creator - compare by email or id
  const isCreator =
    session?.user &&
    (template.createdBy === session.user.id ||
      template.createdBy === session.user.email ||
      template.createdByEmail === session.user.email);

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(template);
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPreview(template);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) onEdit(template);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) onDelete(template);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavorite?.(template.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      className="group cursor-pointer"
      onClick={handlePreview}
    >
      <Card
        className={`h-full bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 ${template.color
          .replace("from-", "hover:border-")
          .replace("to-", "")
          .replace("-500", "-500/50")
          .replace("-600", "")}`}
      >
        <CardHeader className="pb-3">
          {/* Header with icon and title */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center text-2xl shadow-lg`}
              >
                {template.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-lg line-clamp-1 group-hover:text-blue-400 transition-colors">
                  {template.name}
                </h3>
                <p className="text-sm text-slate-400 capitalize">
                  {template.category}
                </p>
              </div>
            </div>

            {/* Favorite button */}
            <button
              onClick={handleFavorite}
              title={isFavorited ? "Remove from favorites" : "Add to favorites"}
              className={`p-2 rounded-lg transition-colors ${
                isFavorited
                  ? "text-red-400 hover:text-red-300"
                  : "text-slate-500 hover:text-red-400"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${isFavorited ? "fill-current" : ""}`}
              />
            </button>
          </div>

          {/* Badges */}
          <div className="flex items-center space-x-2 mb-3">
            <Badge
              className={`text-xs ${complexityColor[template.complexity]}`}
            >
              {template.complexity}
            </Badge>
          </div>

          {/* Creator info */}
          {template.createdByName && (
            <div className="flex items-center space-x-2 mb-3 text-xs text-slate-400">
              <Users className="w-3 h-3" />
              <span>
                Created by{" "}
                <span className="text-slate-300 font-medium">
                  {template.createdByName}
                </span>
              </span>
            </div>
          )}

          {/* Description */}
          <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {template.description}
          </p>
        </CardHeader>

        <CardContent className="pt-0">
          {/* Server count and time estimate */}
          <div className="flex items-center justify-between mb-4 text-xs text-slate-400">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Users className="w-3 h-3 mr-1" />
                {template.servers.length} servers
              </div>
              <div className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {template.estimatedTime}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-4">
            {template.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs text-slate-400 border-slate-600 bg-slate-700/50"
              >
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge
                variant="outline"
                className="text-xs text-slate-400 border-slate-600 bg-slate-700/50"
              >
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>

          {/* Use cases preview */}
          {template.useCases.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-slate-500 mb-2">Perfect for:</p>
              <ul className="text-xs text-slate-400 space-y-1">
                {template.useCases.slice(0, 2).map((useCase, idx) => (
                  <li key={idx} className="flex items-center">
                    <div className="w-1 h-1 bg-slate-500 rounded-full mr-2 flex-shrink-0" />
                    <span className="line-clamp-1">{useCase}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex space-x-2">
            {isCreator && onEdit && (
              <Button
                onClick={handleEdit}
                variant="outline"
                size="sm"
                className="text-slate-300 border-slate-600 hover:bg-slate-700 hover:border-slate-500"
                title="Edit template"
              >
                <Edit className="w-3 h-3" />
              </Button>
            )}
            {isCreator && onDelete && (
              <Button
                onClick={handleDelete}
                variant="outline"
                size="sm"
                className="text-red-400 border-slate-600 hover:bg-red-900/20 hover:border-red-500"
                title="Delete template"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
            <Button
              onClick={handlePreview}
              variant="outline"
              size="sm"
              className="flex-1 text-slate-300 border-slate-600 hover:bg-slate-700 hover:border-slate-500"
            >
              <Play className="w-3 h-3 mr-1" />
              Preview
            </Button>
            <Button
              onClick={handleSelect}
              size="sm"
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-0"
            >
              <Zap className="w-3 h-3 mr-1" />
              Use Template
              <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </div>

          {/* Server preview */}
          <div className="mt-4 pt-4 border-t border-slate-700">
            <p className="text-xs text-slate-500 mb-2">Includes servers:</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {template.servers.slice(0, 2).map((server) => (
                <Badge
                  key={server.serverId}
                  className="text-xs bg-slate-700/80 text-slate-300 border-slate-600"
                >
                  {server.serverName}
                </Badge>
              ))}
              {template.servers.length > 2 && (
                <Badge className="text-xs bg-slate-700/80 text-slate-400 border-slate-600">
                  +{template.servers.length - 2} more
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
