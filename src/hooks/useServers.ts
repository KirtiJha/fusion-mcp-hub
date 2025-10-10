import { useServersContext } from "@/contexts/ServersContext";

export function useServers() {
  return useServersContext();
}
