"use client";

import { usePlayground } from "@/contexts/PlaygroundContext";
import { AVAILABLE_MODELS } from "@/types/playground";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain } from "lucide-react";

export default function ModelSelector() {
  const { session, setModelConfig } = usePlayground();

  return (
    <div className="flex items-center space-x-2">
      <Brain className="w-4 h-4 text-gray-400" />
      <Select
        value={session.modelConfig.modelId}
        onValueChange={(modelId) => {
          const model = AVAILABLE_MODELS.find((m) => m.modelId === modelId);
          if (model) {
            setModelConfig(model);
          }
        }}
      >
        <SelectTrigger className="w-64 bg-gray-800/50 border-gray-700 text-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-gray-900 border-gray-800">
          {AVAILABLE_MODELS.map((model) => (
            <SelectItem
              key={model.modelId}
              value={model.modelId}
              className="text-white hover:bg-gray-800"
            >
              {model.modelName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
