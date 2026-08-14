export type SummaryMode = 'quick' | 'standard' | 'timeline' | 'beginner';
export type Timeframe = 'latest' | '24h' | 'week';
export type ThemeMode = 'oled' | 'sepia' | 'light';
export type FontSize = 'normal' | 'large' | 'xl';

export interface DetailedPoint {
  title: string;
  detail: string;
}

export interface TimelineItem {
  time: string;
  event: string;
}

export interface KeyTerm {
  term: string;
  explanation: string;
}

export interface NewsSummaryData {
  headline: string;
  topicCategory: string;
  lastUpdated: string;
  quickTakeaways: string[];
  overview: string;
  detailedPoints: DetailedPoint[];
  timeline: TimelineItem[];
  impactAndOutlook: string;
  keyTerms: KeyTerm[];
  reliabilityNote: string;
}

export interface NewsSource {
  title: string;
  url: string;
}

export interface NewsResult {
  keyword: string;
  mode: SummaryMode;
  timeframe: Timeframe;
  data: NewsSummaryData;
  sources: NewsSource[];
  readingTimeMinutes: number;
  generatedAt: string;
}

export interface PrivacyStats {
  storedQueriesCount: 0;
  cacheStatus: '完全無効 (Disabled)';
  localStorageStatus: '未使用 (Empty)';
  cookiesStatus: '0個 (No Cookies)';
  telemetryStatus: '完全非送信 (Zero Logging)';
}
