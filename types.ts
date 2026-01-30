
export enum CampaignGoal {
  SALES = 'Sales',
  LEADS = 'Leads',
  APP_INSTALLS = 'App Installs'
}

export enum BrandCategory {
  FASHION = 'Fashion',
  BEAUTY = 'Beauty/Skincare',
  FOOD = 'Food/F&B',
  FITNESS = 'Fitness/Health',
  SAAS = 'SaaS/Tech',
  ELECTRONICS = 'Electronics',
  EDUCATION = 'Education'
}

export enum Verdict {
  GO = 'GO',
  TEST = 'TEST WITH SMALL BUDGET',
  NO_GO = 'NO-GO'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface RelevantPost {
  thumbnail: string;
  url: string;
  date: string;
  caption: string;
  engagement: string;
}

export interface InfluencerProfile {
  photo_url: string;
  display_name: string;
  follower_count: string;
  platform: string;
}

export interface AnalysisModuleResult {
  buying_intent_percentage: number;
  passive_engagement_percentage: number;
  spam_percentage: number;
  fit_score: number;
  fit_explanation: string;
  red_flags: string[];
  key_insights: string[];
  sample_comments: string[];
  authenticity_score: number;
  promotion_saturation: number;
  relevant_posts: RelevantPost[];
  profile: InfluencerProfile;
}

export interface FinalReport {
  handle: string;
  category: BrandCategory;
  goal: CampaignGoal;
  overall_score: number;
  verdict: Verdict;
  modules: AnalysisModuleResult;
  timestamp: string;
  sources: GroundingSource[];
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  recommended?: boolean;
}
