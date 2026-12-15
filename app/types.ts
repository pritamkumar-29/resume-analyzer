export type Analysis = {
  overallScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  bulletRewrites: { original: string; improved: string }[];
  missingSections: string[];
  atsTips: string[];
  jobMatch?: {
    matchScore: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    tailoringTips: string[];
  };
};
