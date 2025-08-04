export interface ComponentResult {
  code: string;
  usage: string;
  dependencies: string[];
  notes: string;
}

export interface OptimizationResult {
  issues: string[];
  optimizedCode: string;
  improvements: string[];
  performanceImpact: string;
  recommendations: string[];
}

export interface ThemeConfigResult {
  config: string;
  setup: string;
  examples: string;
  customizationTips: string[];
}

export interface ExpoDocResult {
  title: string;
  description: string;
  url: string;
  code: string;
  codeLanguage?: string;
  category?: string;
}

export interface TamaguiDocResult {
  title: string;
  description: string;
  url: string;
  props?: string[];
  example: string;
  category?: string;
  usage?: string;
}

export interface ComponentSuggestion {
  name: string;
  purpose: string;
  tamaguiComponents: string[];
  expoApis: string[];
  implementation: string;
  pros: string[];
  considerations: string[];
  complexity: 'simple' | 'medium' | 'complex';
  estimatedTime: string;
}
