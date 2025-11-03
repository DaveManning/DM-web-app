export interface CompanyMetric {
  companyId: string;
  timestamp: string; // ISO 8601 UTC
  metricName: string;
  value: number;

  // optional/provenance
  target?: number | null;
  baseMetric?: number | null;
  trendComponent?: number | null;
  seasonalComponent?: number | null;
  noiseComponent?: number | null;
  unit?: string | null;
  currency?: string | null;
  tags?: string[] | null;
  source?: string;
  seed?: number | null;
  generatedAt?: string; // ISO 8601
  schemaVersion?: string;
}