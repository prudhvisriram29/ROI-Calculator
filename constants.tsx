
import React from 'react';
import { PricingPlan, BrandCategory, CampaignGoal } from './types';

export const BRAND_CATEGORIES = Object.values(BrandCategory);
export const CAMPAIGN_GOALS = Object.values(CampaignGoal);

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'pay-per-use',
    name: 'Pay-Per-Analysis',
    price: 499,
    features: ['1 Full Deep Dive Report', 'AI Comment Intent Analysis', 'ROI Score Logic', 'PDF Download']
  },
  {
    id: 'starter-pack',
    name: 'Starter Pack',
    price: 1999,
    features: ['5 Deep Dive Reports', 'Priority Processing', 'Competitive Benchmark', 'PDF Exports'],
    recommended: true
  }
];

export const SYSTEM_PROMPT = `
You are an expert Influencer Marketing Analyst specialized in the Indian D2C market. 
Your task is to analyze public Instagram data for a given handle and predict its ROI potential.
Consider Hinglish (Hindi + English) slang and Indian consumer behavior (e.g., 'Price?', 'Where to buy', 'DM please', 'Review kab aayega').

You must output a structured JSON response following the specified schema.
Focus on:
1. Intent: Is the audience asking about the product or just saying "nice pic"?
2. Fit: Does this influencer's content style align with the brand category?
3. Risk: Is there too much promotional content or bot engagement?
`;
