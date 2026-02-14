export interface MediaChannel {
  id: string;
  name: string;
  reach: number; // Percentage (0-100)
  icon?: string;
}

export interface ReachStep {
  channelName: string;
  individualReach: number;
  cumulativeReach: number;
  calculationDescription: string;
}

export interface PlanMetadata {
  clientName: string;
  campaignName: string;
  planningMonth: string;
  plannerName: string;
  universeSize: number; // New field for total universe size
}
