import { GeminiService } from '../services/GeminiService.js';
import type { ComponentSuggestion } from '../types/interfaces.js';

describe('GeminiService', () => {
  let geminiService: GeminiService;

  beforeEach(() => {
    geminiService = new GeminiService();
  });

  // Increase timeout for API calls
  beforeAll(() => {
    jest.setTimeout(15000);
  });

  describe('getComponentSuggestions', () => {
    it('should return fallback suggestions when API fails', async () => {
      const request = {
        requirement: 'login form with validation',
        context: 'mobile app',
        preferences: { complexity: 'medium' as const }
      };

      const suggestions: ComponentSuggestion[] = await geminiService.getComponentSuggestions(request);
      
      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);
      
      const firstSuggestion: ComponentSuggestion = suggestions[0];
      expect(firstSuggestion).toHaveProperty('name');
      expect(firstSuggestion).toHaveProperty('purpose');
      expect(firstSuggestion).toHaveProperty('tamaguiComponents');
      expect(firstSuggestion).toHaveProperty('expoApis');
      expect(firstSuggestion).toHaveProperty('complexity');
      expect(firstSuggestion).toHaveProperty('estimatedTime');
    });

    it('should handle button requirements correctly', async () => {
      const request = {
        requirement: 'interactive button with feedback',
        context: 'mobile app',
      };

      const suggestions: ComponentSuggestion[] = await geminiService.getComponentSuggestions(request);
      
      expect(suggestions).toBeDefined();
      expect(suggestions.length).toBeGreaterThan(0);
      
      const suggestion: ComponentSuggestion = suggestions[0];
      expect(suggestion.name.toLowerCase()).toContain('button');
      expect(suggestion.tamaguiComponents).toContain('Button');
      expect(Array.isArray(suggestion.tamaguiComponents)).toBe(true);
      expect(Array.isArray(suggestion.expoApis)).toBe(true);
    });

    it('should handle empty requirements gracefully', async () => {
      const request = {
        requirement: '',
        context: '',
      };

      const suggestions: ComponentSuggestion[] = await geminiService.getComponentSuggestions(request);
      
      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
      // Should still return fallback suggestions even for empty requirements
      expect(suggestions.length).toBeGreaterThan(0);
    });
  });

  describe('analyzeComponentCode', () => {
    it('should analyze component code and provide feedback', async () => {
      const sampleCode = `
        import React from 'react';
        import { View, Text } from 'react-native';
        
        export default function MyComponent() {
          return (
            <View>
              <Text>Hello World</Text>
            </View>
          );
        }
      `;

      const result = await geminiService.analyzeComponentCode(sampleCode, ['performance']);
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty('issues');
      expect(result).toHaveProperty('suggestions');
      expect(result).toHaveProperty('optimizedCode');
      expect(result).toHaveProperty('explanation');
      
      expect(Array.isArray(result.issues)).toBe(true);
      expect(Array.isArray(result.suggestions)).toBe(true);
      expect(typeof result.optimizedCode).toBe('string');
      expect(typeof result.explanation).toBe('string');
      
      // Verify content is meaningful
      expect(result.optimizedCode.length).toBeGreaterThan(0);
      expect(result.explanation.length).toBeGreaterThan(0);
    });
  });

  describe('generateThemeConfig', () => {
    it('should generate theme configuration', async () => {
      const requirements = {
        colorScheme: 'dark',
        primaryColor: '#007AFF',
        designSystem: 'material',
      };

      const result = await geminiService.generateThemeConfig(requirements);
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty('config');
      expect(result).toHaveProperty('explanation');
      expect(result).toHaveProperty('customizationTips');
      
      expect(typeof result.config).toBe('string');
      expect(typeof result.explanation).toBe('string');
      expect(Array.isArray(result.customizationTips)).toBe(true);
      
      // Verify content is meaningful
      expect(result.config.length).toBeGreaterThan(0);
      expect(result.explanation.length).toBeGreaterThan(0);
      expect(result.customizationTips.length).toBeGreaterThan(0);
    });

    it('should handle minimal theme requirements', async () => {
      const requirements = {
        colorScheme: 'light',
      };

      const result = await geminiService.generateThemeConfig(requirements);
      
      expect(result).toBeDefined();
      expect(typeof result.config).toBe('string');
      expect(typeof result.explanation).toBe('string');
      expect(Array.isArray(result.customizationTips)).toBe(true);
    });
  });
});
