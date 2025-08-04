import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ComponentSuggestion } from '../types/interfaces.js';

export interface SuggestionRequest {
  requirement: string;
  context?: string;
  preferences?: {
    complexity?: 'simple' | 'medium' | 'complex';
    accessibility?: boolean;
    performance?: boolean;
  };
}

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || 'your-gemini-api-key';
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async getComponentSuggestions(request: SuggestionRequest): Promise<ComponentSuggestion[]> {
    try {
      const prompt = this.buildComponentSuggestionPrompt(request);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseComponentSuggestions(text);
    } catch (error) {
      console.error('Error getting component suggestions:', error);
      return this.getFallbackSuggestions(request);
    }
  }

  async analyzeComponentCode(code: string, goals: string[]): Promise<{
    issues: string[];
    suggestions: string[];
    optimizedCode: string;
    explanation: string;
  }> {
    try {
      const prompt = this.buildCodeAnalysisPrompt(code, goals);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseCodeAnalysis(text, code);
    } catch (error) {
      console.error('Error analyzing component code:', error);
      return {
        issues: ['Unable to analyze code at this time'],
        suggestions: ['Please check your code manually'],
        optimizedCode: code,
        explanation: 'Analysis service temporarily unavailable',
      };
    }
  }

  async generateThemeConfig(requirements: {
    colorScheme: string;
    primaryColor?: string;
    designSystem?: string;
    components?: string[];
  }): Promise<{
    config: string;
    explanation: string;
    customizationTips: string[];
  }> {
    try {
      const prompt = this.buildThemeConfigPrompt(requirements);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseThemeConfig(text);
    } catch (error) {
      console.error('Error generating theme config:', error);
      return this.getFallbackThemeConfig(requirements);
    }
  }

  private buildComponentSuggestionPrompt(request: SuggestionRequest): string {
    return `
You are an expert React Native/Expo developer specializing in Tamagui UI components. 
Analyze the following requirement and provide 3-5 component suggestions.

REQUIREMENT: ${request.requirement}
${request.context ? `CONTEXT: ${request.context}` : ''}
${request.preferences ? `PREFERENCES: ${JSON.stringify(request.preferences)}` : ''}

For each suggestion, provide:
1. Component name and purpose
2. Relevant Tamagui components to use
3. Expo APIs that might be needed
4. High-level implementation approach
5. Pros and benefits
6. Considerations and potential challenges
7. Complexity level (simple/medium/complex)
8. Estimated implementation time

Focus on:
- Modern React Native/Expo best practices
- Tamagui's design system and theming
- Performance considerations
- Accessibility features
- Cross-platform compatibility
- Reusability and maintainability

Respond in JSON format with an array of suggestions.

Example format:
{
  "suggestions": [
    {
      "name": "ComponentName",
      "purpose": "What this component does",
      "tamaguiComponents": ["Button", "View", "Text"],
      "expoApis": ["expo-haptics", "expo-linear-gradient"],
      "implementation": "High-level approach description",
      "pros": ["Benefit 1", "Benefit 2"],
      "considerations": ["Challenge 1", "Challenge 2"],
      "complexity": "medium",
      "estimatedTime": "2-4 hours"
    }
  ]
}
`;
  }

  private buildCodeAnalysisPrompt(code: string, goals: string[]): string {
    return `
You are an expert React Native/Expo developer. Analyze this Tamagui/Expo component code for optimization opportunities.

CODE TO ANALYZE:
\`\`\`tsx
${code}
\`\`\`

OPTIMIZATION GOALS: ${goals.join(', ')}

Please provide:
1. Issues found in the current code
2. Specific suggestions for improvement
3. Optimized version of the code
4. Explanation of changes made

Focus on:
- Performance optimizations (memoization, lazy loading, etc.)
- Accessibility improvements (screen readers, keyboard navigation)
- Code readability and maintainability
- Tamagui best practices
- React Native/Expo platform optimizations
- Responsive design considerations

Respond in JSON format:
{
  "issues": ["Issue 1", "Issue 2"],
  "suggestions": ["Suggestion 1", "Suggestion 2"],
  "optimizedCode": "// Optimized code here",
  "explanation": "Explanation of changes"
}
`;
  }

  private buildThemeConfigPrompt(requirements: any): string {
    return `
Generate a Tamagui theme configuration based on these requirements:

REQUIREMENTS: ${JSON.stringify(requirements)}

Create a complete Tamagui theme configuration that includes:
1. Color tokens (primary, secondary, background, text colors)
2. Size tokens (spacing, font sizes, component sizes)
3. Component variants
4. Dark/light mode support if requested
5. Responsive breakpoints

Provide:
1. Complete configuration code
2. Explanation of the theme structure
3. Customization tips for extending the theme

Focus on:
- Modern design principles
- Accessibility (contrast ratios, readable fonts)
- Consistency across components
- Flexibility for customization
- Best practices for theme organization

Respond in JSON format:
{
  "config": "// Complete theme configuration code",
  "explanation": "How the theme works",
  "customizationTips": ["Tip 1", "Tip 2"]
}
`;
  }

  private parseComponentSuggestions(text: string): ComponentSuggestion[] {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.suggestions) {
          return parsed.suggestions;
        }
      }
      
      // If JSON parsing fails, extract information manually
      return this.extractSuggestionsFromText(text);
    } catch (error) {
      console.error('Error parsing suggestions:', error);
      return this.getDefaultSuggestions();
    }
  }

  private parseCodeAnalysis(text: string, originalCode: string): any {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.extractCodeAnalysisFromText(text, originalCode);
    } catch (error) {
      console.error('Error parsing code analysis:', error);
      return {
        issues: ['Unable to parse analysis'],
        suggestions: ['Please review manually'],
        optimizedCode: originalCode,
        explanation: 'Analysis parsing failed',
      };
    }
  }

  private parseThemeConfig(text: string): any {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.extractThemeConfigFromText(text);
    } catch (error) {
      console.error('Error parsing theme config:', error);
      return {
        config: '// Theme configuration parsing failed',
        explanation: 'Unable to generate theme configuration',
        customizationTips: ['Please create theme manually'],
      };
    }
  }

  private extractSuggestionsFromText(text: string): ComponentSuggestion[] {
    // Fallback text parsing implementation
    const suggestions: ComponentSuggestion[] = [];
    
    // Simple regex patterns to extract information
    const nameMatches = text.match(/(?:name|component):\s*"?([^"\n]+)"?/gi) || [];
    const purposeMatches = text.match(/(?:purpose|description):\s*"?([^"\n]+)"?/gi) || [];
    
    for (let i = 0; i < Math.min(nameMatches.length, 3); i++) {
      suggestions.push({
        name: nameMatches[i]?.split(':')[1]?.trim() || `Component ${i + 1}`,
        purpose: purposeMatches[i]?.split(':')[1]?.trim() || 'UI component',
        tamaguiComponents: ['View', 'Text'],
        expoApis: [],
        implementation: 'Create component using Tamagui primitives',
        pros: ['Consistent styling', 'Theme support'],
        considerations: ['Test on all platforms'],
        complexity: 'medium' as const,
        estimatedTime: '2-4 hours',
      });
    }
    
    return suggestions.length > 0 ? suggestions : this.getDefaultSuggestions();
  }

  private extractCodeAnalysisFromText(text: string, originalCode: string): any {
    return {
      issues: ['Text parsing not implemented'],
      suggestions: ['Use structured JSON response'],
      optimizedCode: originalCode,
      explanation: 'Please use JSON format for analysis',
    };
  }

  private extractThemeConfigFromText(text: string): any {
    return {
      config: '// Please provide JSON format for theme config',
      explanation: 'Text parsing not available',
      customizationTips: ['Use JSON format for better results'],
    };
  }

  private getFallbackSuggestions(request: SuggestionRequest): ComponentSuggestion[] {
    // Provide sensible defaults based on common requirements
    const requirementLower = request.requirement.toLowerCase();
    
    if (requirementLower.includes('login') || requirementLower.includes('auth')) {
      return [
        {
          name: 'LoginForm',
          purpose: 'User authentication form with email and password',
          tamaguiComponents: ['Form', 'Input', 'Button', 'YStack', 'Text'],
          expoApis: ['expo-secure-store', 'expo-haptics'],
          implementation: 'Create a form with validation, secure storage for credentials, and haptic feedback',
          pros: ['Secure credential storage', 'Built-in validation', 'Accessible form controls'],
          considerations: ['Implement proper error handling', 'Add biometric authentication option'],
          complexity: 'medium',
          estimatedTime: '3-5 hours',
        },
      ];
    }
    
    if (requirementLower.includes('button') || requirementLower.includes('action')) {
      return [
        {
          name: 'ActionButton',
          purpose: 'Interactive button with feedback and loading states',
          tamaguiComponents: ['Button', 'Spinner', 'View'],
          expoApis: ['expo-haptics'],
          implementation: 'Create button with loading state, haptic feedback, and accessibility features',
          pros: ['Clear user feedback', 'Accessible interaction', 'Consistent styling'],
          considerations: ['Handle loading states properly', 'Ensure touch targets meet accessibility guidelines'],
          complexity: 'simple',
          estimatedTime: '1-2 hours',
        },
      ];
    }
    
    return this.getDefaultSuggestions();
  }

  private getDefaultSuggestions(): ComponentSuggestion[] {
    return [
      {
        name: 'CustomComponent',
        purpose: 'Reusable UI component built with Tamagui',
        tamaguiComponents: ['View', 'Text', 'Button'],
        expoApis: [],
        implementation: 'Build component using Tamagui design system with theme support',
        pros: ['Consistent design', 'Theme integration', 'Cross-platform'],
        considerations: ['Test accessibility', 'Optimize performance'],
        complexity: 'medium',
        estimatedTime: '2-4 hours',
      },
    ];
  }

  private getFallbackThemeConfig(requirements: any): any {
    return {
      config: `// Tamagui Theme Configuration
import { createTamagui, createTokens } from '@tamagui/core'

const tokens = createTokens({
  color: {
    primary: '${requirements.primaryColor || '#007AFF'}',
    background: '${requirements.colorScheme === 'dark' ? '#000000' : '#FFFFFF'}',
    text: '${requirements.colorScheme === 'dark' ? '#FFFFFF' : '#000000'}',
  },
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
  },
  size: {
    1: 20,
    2: 24,
    3: 28,
    4: 32,
    5: 36,
    6: 40,
  },
  radius: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
  },
})

const config = createTamagui({
  tokens,
  themes: {
    light: {
      background: tokens.color.background,
      color: tokens.color.text,
    },
    dark: {
      background: '#000000',
      color: '#FFFFFF',
    },
  },
})

export default config`,
      explanation: 'Basic theme configuration with color, spacing, and sizing tokens',
      customizationTips: [
        'Add more color variations for different states',
        'Define component-specific variants',
        'Create responsive breakpoints for different screen sizes',
        'Add animation configurations',
      ],
    };
  }
}
