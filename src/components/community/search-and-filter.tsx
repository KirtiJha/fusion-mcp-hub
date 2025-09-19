"use client";

import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  SlidersHorizontal,
  X,
  Grid3X3,
  List,
  TrendingUp,
  Star,
  Download,
  Calendar,
  ArrowUpDown,
} from "lucide-react";

export interface SearchFilters {
  query: string;
  category: string;
  tags: string[];
  rating: number;
  sortBy: "downloads" | "rating" | "created" | "updated" | "name";
  sortOrder: "asc" | "desc";
  featured: boolean | null;
  status: "all" | "approved" | "pending";
}

interface SearchAndFilterProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  categories: string[];
  popularTags: string[];
  totalResults: number;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
}

const SORT_OPTIONS = [
  { value: "downloads", label: "Downloads", icon: Download },
  { value: "rating", label: "Rating", icon: Star },
  { value: "created", label: "Newest", icon: Calendar },
  { value: "updated", label: "Recently Updated", icon: TrendingUp },
  { value: "name", label: "Name", icon: ArrowUpDown },
] as const;

const RATING_OPTIONS = [
  { value: 0, label: "All Ratings" },
  { value: 4, label: "4+ Stars" },
  { value: 3, label: "3+ Stars" },
  { value: 2, label: "2+ Stars" },
  { value: 1, label: "1+ Stars" },
];

export function SearchAndFilter({
  filters,
  onFiltersChange,
  categories,
  popularTags,
  totalResults,
  viewMode,
  onViewModeChange,
}: SearchAndFilterProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [tempFilters, setTempFilters] = useState(filters);

  useEffect(() => {
    setTempFilters(filters);
  }, [filters]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category) count++;
    if (filters.tags.length > 0) count++;
    if (filters.rating > 0) count++;
    if (filters.featured !== null) count++;
    if (filters.status !== "all") count++;
    return count;
  }, [filters]);

  const handleSearch = (query: string) => {
    onFiltersChange({ ...filters, query });
  };

  const handleQuickFilter = (
    key: keyof SearchFilters,
    value: SearchFilters[keyof SearchFilters]
  ) => {
    // Convert "all" back to empty string for category filter
    const processedValue = key === "category" && value === "all" ? "" : value;
    onFiltersChange({ ...filters, [key]: processedValue });
  };

  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFiltersChange({ ...filters, tags: newTags });
  };

  const applyAdvancedFilters = () => {
    onFiltersChange(tempFilters);
    setIsAdvancedOpen(false);
  };

  const resetFilters = () => {
    const resetFilters: SearchFilters = {
      query: "",
      category: "",
      tags: [],
      rating: 0,
      sortBy: "downloads",
      sortOrder: "desc",
      featured: null,
      status: "approved",
    };
    onFiltersChange(resetFilters);
    setTempFilters(resetFilters);
  };

  const clearFilter = (filterType: keyof SearchFilters) => {
    switch (filterType) {
      case "category":
        handleQuickFilter("category", "all");
        break;
      case "tags":
        handleQuickFilter("tags", []);
        break;
      case "rating":
        handleQuickFilter("rating", 0);
        break;
      case "featured":
        handleQuickFilter("featured", null);
        break;
      case "status":
        handleQuickFilter("status", "approved");
        break;
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Search Bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search MCP servers..."
            value={filters.query}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <Dialog open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Advanced Filters</DialogTitle>
              <DialogDescription>
                Refine your search with detailed filtering options
              </DialogDescription>
            </DialogHeader>
            <AdvancedFilters
              filters={tempFilters}
              onFiltersChange={setTempFilters}
              categories={categories}
              popularTags={popularTags}
              onApply={applyAdvancedFilters}
              onReset={resetFilters}
            />
          </DialogContent>
        </Dialog>

        <div className="flex rounded-md border">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("grid")}
            className="rounded-r-none"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("list")}
            className="rounded-l-none"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <Select
            value={filters.sortBy}
            onValueChange={(value) =>
              handleQuickFilter("sortBy", value as SearchFilters["sortBy"])
            }
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {option.label}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleQuickFilter(
                "sortOrder",
                filters.sortOrder === "asc" ? "desc" : "asc"
              )
            }
          >
            <ArrowUpDown className="h-4 w-4" />
            {filters.sortOrder === "asc" ? "↑" : "↓"}
          </Button>
        </div>

        {categories.length > 0 && (
          <Select
            value={filters.category || "all"}
            onValueChange={(value) => handleQuickFilter("category", value)}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Button
          variant={filters.featured ? "default" : "outline"}
          size="sm"
          onClick={() =>
            handleQuickFilter("featured", filters.featured ? null : true)
          }
        >
          <Star className="h-4 w-4 mr-1" />
          Featured
        </Button>

        <div className="text-sm text-muted-foreground">
          {totalResults.toLocaleString()} result{totalResults !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">Active filters:</span>

          {filters.category && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Category: {filters.category}
              <button
                onClick={() => clearFilter("category")}
                title="Remove category filter"
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {tag}
              <button
                onClick={() => handleTagToggle(tag)}
                title={`Remove ${tag} tag`}
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          {filters.rating > 0 && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.rating}+ Stars
              <button
                onClick={() => clearFilter("rating")}
                title="Remove rating filter"
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.featured && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Featured
              <button
                onClick={() => clearFilter("featured")}
                title="Remove featured filter"
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.status !== "approved" && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Status: {filters.status}
              <button
                onClick={() => clearFilter("status")}
                title="Remove status filter"
                className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Clear all
          </Button>
        </div>
      )}

      {/* Popular Tags */}
      {popularTags.length > 0 && filters.query === "" && (
        <div className="space-y-2">
          <span className="text-sm text-muted-foreground">Popular tags:</span>
          <div className="flex flex-wrap gap-2">
            {popularTags.slice(0, 10).map((tag) => (
              <Button
                key={tag}
                variant={filters.tags.includes(tag) ? "default" : "outline"}
                size="sm"
                onClick={() => handleTagToggle(tag)}
                className="h-7 text-xs"
              >
                {tag}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AdvancedFilters({
  filters,
  onFiltersChange,
  categories,
  popularTags,
  onApply,
  onReset,
}: {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  categories: string[];
  popularTags: string[];
  onApply: () => void;
  onReset: () => void;
}) {
  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFiltersChange({ ...filters, tags: newTags });
  };

  return (
    <div className="space-y-6 py-4">
      <Tabs defaultValue="filters" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="filters">Filters</TabsTrigger>
          <TabsTrigger value="sorting">Sorting</TabsTrigger>
        </TabsList>

        <TabsContent value="filters" className="space-y-4 mt-4">
          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select
              value={filters.category}
              onValueChange={(value) =>
                onFiltersChange({ ...filters, category: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Rating Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Minimum Rating</label>
            <Select
              value={filters.rating.toString()}
              onValueChange={(value) =>
                onFiltersChange({ ...filters, rating: parseInt(value) })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RATING_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value.toString()}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Featured Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Server Type</label>
            <Select
              value={
                filters.featured === null
                  ? "all"
                  : filters.featured
                  ? "featured"
                  : "regular"
              }
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  featured:
                    value === "all"
                      ? null
                      : value === "featured"
                      ? true
                      : false,
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Servers</SelectItem>
                <SelectItem value="featured">Featured Only</SelectItem>
                <SelectItem value="regular">Regular Servers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  status: value as SearchFilters["status"],
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tags Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tags</label>
            <Card>
              <CardContent className="pt-4">
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <Button
                      key={tag}
                      variant={
                        filters.tags.includes(tag) ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => handleTagToggle(tag)}
                      className="h-7 text-xs"
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
                {filters.tags.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <span className="text-xs text-muted-foreground">
                      Selected: {filters.tags.join(", ")}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sorting" className="space-y-4 mt-4">
          {/* Sort By */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Sort By</label>
            <Select
              value={filters.sortBy}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  sortBy: value as SearchFilters["sortBy"],
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Sort Order */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Sort Order</label>
            <Select
              value={filters.sortOrder}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  sortOrder: value as SearchFilters["sortOrder"],
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Descending (High to Low)</SelectItem>
                <SelectItem value="asc">Ascending (Low to High)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={onReset}>
          Reset All
        </Button>
        <Button onClick={onApply}>Apply Filters</Button>
      </div>
    </div>
  );
}
