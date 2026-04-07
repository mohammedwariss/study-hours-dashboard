export interface StudentData {
  id: string;
  prevHours: number;
  prevPercentage: number;
  currentHours: number;
  currentPercentage: number;
}

export interface AnalyticsData {
  total_students: number;
  probability: number;
  correlation: number;
  regression: {
    a: number;
    b: number;
  };
  hypothesis: {
    h0: string;
    h1: string;
    conclusion: string;
    is_h0_rejected: boolean;
  };
  averages: {
    prevHours: number;
    prevPercent: number;
    currentHours: number;
    currentPercent: number;
  };
}
