"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  selectedCategories: string[];
  selectedComplexities: string[];
  onCategoryToggle: (category: string) => void;
  onComplexityToggle: (complexity: string) => void;
  onClearFilters: () => void;
}

const COMPLEXITIES = ["beginner", "intermediate", "advanced"];

export function FilterPanel({
  isOpen,
  onClose,
  categories,
  selectedCategories,
  selectedComplexities,
  onCategoryToggle,
  onComplexityToggle,
  onClearFilters,
}: FilterPanelProps) {
  const activeFiltersCount =
    selectedCategories.length + selectedComplexities.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-slate-200 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Filter Templates</DialogTitle>
          <DialogDescription className="text-slate-400">
            Refine your search with filters
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <Badge
                variant="outline"
                className="text-slate-300 border-slate-600"
              >
                {activeFiltersCount} active{" "}
                {activeFiltersCount === 1 ? "filter" : "filters"}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-slate-400 hover:text-slate-200"
              >
                Clear all
              </Button>
            </div>
          )}

          {/* Category Filter */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold text-white">Category</Label>
            <div className="space-y-3">
              {categories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category}`}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => onCategoryToggle(category)}
                    className="border-slate-600 data-[state=checked]:bg-blue-600"
                  />
                  <label
                    htmlFor={`category-${category}`}
                    className="text-sm text-slate-300 cursor-pointer"
                  >
                    {category}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Complexity Filter */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold text-white">
              Complexity
            </Label>
            <div className="space-y-3">
              {COMPLEXITIES.map((complexity) => (
                <div key={complexity} className="flex items-center space-x-2">
                  <Checkbox
                    id={`complexity-${complexity}`}
                    checked={selectedComplexities.includes(complexity)}
                    onCheckedChange={() => onComplexityToggle(complexity)}
                    className="border-slate-600 data-[state=checked]:bg-blue-600"
                  />
                  <label
                    htmlFor={`complexity-${complexity}`}
                    className="text-sm text-slate-300 cursor-pointer capitalize"
                  >
                    {complexity}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Apply Button */}
          <div className="pt-6 border-t border-slate-700">
            <Button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
