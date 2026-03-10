import { useMemo } from 'react';
import { useMissionControlStore } from '../store/useMissionControlStore';
import { AgentDefinition, AgentOperational, AgentLayout } from '../types';

export interface AgentFullData {
  id: string;
  def: AgentDefinition;
  op: AgentOperational;
  layout: AgentLayout;
}

export interface GroupedAgents {
  groupName: string;
  agents: AgentFullData[];
}

export const useAgentDirectory = () => {
  const definitions = useMissionControlStore(s => s.definitions);
  const operational = useMissionControlStore(s => s.operational);
  const layouts = useMissionControlStore(s => s.layouts);
  const filters = useMissionControlStore(s => s.filters);
  const groupBy = useMissionControlStore(s => s.groupBy);

  const { filteredAgents, filteredIds } = useMemo(() => {
    const allIds = Object.keys(definitions);
    const result: AgentFullData[] = [];
    const ids = new Set<string>();

    for (const id of allIds) {
      const def = definitions[id];
      const op = operational[id];
      const layout = layouts[id];

      if (!def || !op || !layout) continue;

      // 1. Search Filter
      if (filters.search) {
        const query = filters.search.toLowerCase();
        if (!def.name.toLowerCase().includes(query) && !def.role.toLowerCase().includes(query)) {
          continue;
        }
      }

      // 2. Status Filter
      if (filters.statuses.length > 0) {
        if (!filters.statuses.includes(op.status)) {
          continue;
        }
      }

      // 3. Zone Filter
      if (filters.zones.length > 0) {
        if (!filters.zones.includes(layout.zone)) {
          continue;
        }
      }

      result.push({ id, def, op, layout });
      ids.add(id);
    }

    return { filteredAgents: result, filteredIds: ids };
  }, [definitions, operational, layouts, filters]);

  const groupedAgents = useMemo(() => {
    if (groupBy === 'none') {
      return [{ groupName: 'Todos', agents: filteredAgents }];
    }

    const groups: Record<string, AgentFullData[]> = {};

    filteredAgents.forEach(agent => {
      let key = 'Otros';
      if (groupBy === 'zone') key = agent.layout.zone;
      if (groupBy === 'status') key = agent.op.status.toUpperCase();

      if (!groups[key]) groups[key] = [];
      groups[key].push(agent);
    });

    // Convert to array and sort alphabetically by group name
    return Object.entries(groups)
      .map(([groupName, agents]) => ({ groupName, agents }))
      .sort((a, b) => a.groupName.localeCompare(b.groupName));
  }, [filteredAgents, groupBy]);

  return {
    filteredAgents,
    filteredIds, // Useful for O(1) lookups in the map
    groupedAgents,
    totalCount: filteredAgents.length
  };
};
