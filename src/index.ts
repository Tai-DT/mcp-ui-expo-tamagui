#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

import { ExpoDocsService } from './services/ExpoDocsService.js';
import { TamaguiDocsService } from './services/TamaguiDocsService.js';
import { GeminiService } from './services/GeminiService.js';
import { ComponentGenerator } from './services/ComponentGenerator.js';
import { setupErrorHandling } from './utils/errorHandler.js';
import type { 
  ComponentResult, 
  OptimizationResult, 
  ThemeConfigResult,
  ExpoDocResult,
  TamaguiDocResult,
  ComponentSuggestion
} from './types/interfaces.js';

class MCPUIExpoTamaguiServer {
  private server: Server;
  private expoDocsService: ExpoDocsService;
  private tamaguiDocsService: TamaguiDocsService;
  private geminiService: GeminiService;
  private componentGenerator: ComponentGenerator;

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-ui-expo-tamagui',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.expoDocsService = new ExpoDocsService();
    this.tamaguiDocsService = new TamaguiDocsService();
    this.geminiService = new GeminiService();
    this.componentGenerator = new ComponentGenerator(
      this.expoDocsService,
      this.tamaguiDocsService,
      this.geminiService
    );

    this.setupToolHandlers();
    setupErrorHandling();
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'generate_ui_component',
            description: 'Generate UI component using Expo + Tamagui with AI assistance',
            inputSchema: {
              type: 'object',
              properties: {
                description: {
                  type: 'string',
                  description: 'Description of the UI component to generate',
                },
                componentType: {
                  type: 'string',
                  enum: ['screen', 'component', 'layout', 'form', 'navigation'],
                  description: 'Type of component to generate',
                },
                style: {
                  type: 'string',
                  enum: ['minimal', 'modern', 'material', 'ios', 'custom'],
                  description: 'Design style preference',
                },
                features: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Specific features to include (animations, gestures, etc.)',
                },
                platform: {
                  type: 'string',
                  enum: ['ios', 'android', 'web', 'universal'],
                  description: 'Target platform',
                },
              },
              required: ['description', 'componentType'],
            },
          },
          {
            name: 'search_expo_docs',
            description: 'Search Expo documentation for specific topics',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query for Expo documentation',
                },
                category: {
                  type: 'string',
                  enum: ['components', 'apis', 'guides', 'sdk', 'cli'],
                  description: 'Documentation category to search in',
                },
              },
              required: ['query'],
            },
          },
          {
            name: 'search_tamagui_docs',
            description: 'Search Tamagui documentation for components and styling',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query for Tamagui documentation',
                },
                category: {
                  type: 'string',
                  enum: ['components', 'styling', 'animations', 'themes', 'config'],
                  description: 'Documentation category to search in',
                },
              },
              required: ['query'],
            },
          },
          {
            name: 'get_component_suggestions',
            description: 'Get AI-powered component suggestions based on requirements',
            inputSchema: {
              type: 'object',
              properties: {
                requirement: {
                  type: 'string',
                  description: 'App or feature requirement description',
                },
                context: {
                  type: 'string',
                  description: 'Additional context about the app or use case',
                },
                preferences: {
                  type: 'object',
                  properties: {
                    complexity: {
                      type: 'string',
                      enum: ['simple', 'medium', 'complex'],
                    },
                    accessibility: {
                      type: 'boolean',
                      description: 'Whether to prioritize accessibility features',
                    },
                    performance: {
                      type: 'boolean',
                      description: 'Whether to prioritize performance optimizations',
                    },
                  },
                },
              },
              required: ['requirement'],
            },
          },
          {
            name: 'optimize_component',
            description: 'Optimize existing component code with AI suggestions',
            inputSchema: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  description: 'Existing component code to optimize',
                },
                optimizationGoals: {
                  type: 'array',
                  items: {
                    type: 'string',
                    enum: ['performance', 'accessibility', 'readability', 'reusability', 'responsive'],
                  },
                  description: 'Optimization goals',
                },
                targetPlatform: {
                  type: 'string',
                  enum: ['ios', 'android', 'web', 'universal'],
                  description: 'Target platform for optimization',
                },
              },
              required: ['code'],
            },
          },
          {
            name: 'create_theme_config',
            description: 'Generate Tamagui theme configuration',
            inputSchema: {
              type: 'object',
              properties: {
                colorScheme: {
                  type: 'string',
                  enum: ['light', 'dark', 'auto'],
                  description: 'Color scheme preference',
                },
                primaryColor: {
                  type: 'string',
                  description: 'Primary color (hex code)',
                },
                designSystem: {
                  type: 'string',
                  enum: ['material', 'ios', 'custom'],
                  description: 'Design system to follow',
                },
                components: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Components to include in theme',
                },
              },
              required: ['colorScheme'],
            },
          },
        ] as Tool[],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'generate_ui_component':
            return await this.handleGenerateUIComponent(args);
          case 'search_expo_docs':
            return await this.handleSearchExpoDocs(args);
          case 'search_tamagui_docs':
            return await this.handleSearchTamaguiDocs(args);
          case 'get_component_suggestions':
            return await this.handleGetComponentSuggestions(args);
          case 'optimize_component':
            return await this.handleOptimizeComponent(args);
          case 'create_theme_config':
            return await this.handleCreateThemeConfig(args);
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
            },
          ],
        };
      }
    });
  }

  private async handleGenerateUIComponent(args: any) {
    const component: ComponentResult = await this.componentGenerator.generateComponent(args);
    return {
      content: [
        {
          type: 'text',
          text: `# Generated ${args.componentType} Component\n\n## Description\n${args.description}\n\n## Code\n\`\`\`tsx\n${component.code}\n\`\`\`\n\n## Usage\n${component.usage}\n\n## Dependencies\n${component.dependencies.map((dep: string) => `- ${dep}`).join('\n')}\n\n## Notes\n${component.notes}`,
        },
      ],
    };
  }

  private async handleSearchExpoDocs(args: any) {
    const results: ExpoDocResult[] = await this.expoDocsService.searchDocs(args.query, args.category);
    return {
      content: [
        {
          type: 'text',
          text: `# Expo Documentation Search Results\n\n${results.map((result: ExpoDocResult) => 
            `## ${result.title}\n${result.description}\n\n**URL:** ${result.url}\n\n**Code Example:**\n\`\`\`${result.codeLanguage || 'javascript'}\n${result.code}\n\`\`\`\n\n---\n`
          ).join('\n')}`,
        },
      ],
    };
  }

  private async handleSearchTamaguiDocs(args: any) {
    const results: TamaguiDocResult[] = await this.tamaguiDocsService.searchDocs(args.query, args.category);
    return {
      content: [
        {
          type: 'text',
          text: `# Tamagui Documentation Search Results\n\n${results.map((result: TamaguiDocResult) => 
            `## ${result.title}\n${result.description}\n\n**URL:** ${result.url}\n\n**Props:** ${result.props?.join(', ') || 'N/A'}\n\n**Example:**\n\`\`\`tsx\n${result.example}\n\`\`\`\n\n---\n`
          ).join('\n')}`,
        },
      ],
    };
  }

  private async handleGetComponentSuggestions(args: any) {
    const suggestions: ComponentSuggestion[] = await this.geminiService.getComponentSuggestions(args);
    return {
      content: [
        {
          type: 'text',
          text: `# AI Component Suggestions\n\n## Requirement\n${args.requirement}\n\n## Recommended Components\n\n${suggestions.map((suggestion: ComponentSuggestion, index: number) => 
            `### ${index + 1}. ${suggestion.name}\n\n**Purpose:** ${suggestion.purpose}\n\n**Tamagui Components:** ${suggestion.tamaguiComponents.join(', ')}\n\n**Expo APIs:** ${suggestion.expoApis.join(', ')}\n\n**Implementation Approach:**\n${suggestion.implementation}\n\n**Pros:**\n${suggestion.pros.map((pro: string) => `- ${pro}`).join('\n')}\n\n**Considerations:**\n${suggestion.considerations.map((con: string) => `- ${con}`).join('\n')}\n\n---\n`
          ).join('\n')}`,
        },
      ],
    };
  }

  private async handleOptimizeComponent(args: any) {
    const optimization: OptimizationResult = await this.componentGenerator.optimizeComponent(args);
    return {
      content: [
        {
          type: 'text',
          text: `# Component Optimization Results\n\n## Original Issues Identified\n${optimization.issues.map((issue: string) => `- ${issue}`).join('\n')}\n\n## Optimized Code\n\`\`\`tsx\n${optimization.optimizedCode}\n\`\`\`\n\n## Improvements Made\n${optimization.improvements.map((improvement: string) => `- ${improvement}`).join('\n')}\n\n## Performance Impact\n${optimization.performanceImpact}\n\n## Additional Recommendations\n${optimization.recommendations.map((rec: string) => `- ${rec}`).join('\n')}`,
        },
      ],
    };
  }

  private async handleCreateThemeConfig(args: any) {
    const themeConfig: ThemeConfigResult = await this.componentGenerator.createThemeConfig(args);
    return {
      content: [
        {
          type: 'text',
          text: `# Tamagui Theme Configuration\n\n## Configuration File\n\`\`\`typescript\n${themeConfig.config}\n\`\`\`\n\n## Setup Instructions\n${themeConfig.setup}\n\n## Usage Examples\n\`\`\`tsx\n${themeConfig.examples}\n\`\`\`\n\n## Customization Tips\n${themeConfig.customizationTips.map((tip: string) => `- ${tip}`).join('\n')}`,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('MCP UI Expo Tamagui Server running on stdio');
  }
}

const server = new MCPUIExpoTamaguiServer();
server.run().catch(console.error);
