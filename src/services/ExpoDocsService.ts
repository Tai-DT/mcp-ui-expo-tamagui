import axios from 'axios';
// @ts-ignore - cheerio types may not be available
import * as cheerio from 'cheerio';
import type { ExpoDocResult } from '../types/interfaces.js';

interface ExpoDocResultWithCategory extends ExpoDocResult {
  category: string;
}

export class ExpoDocsService {
  private readonly baseUrl = 'https://docs.expo.dev';
  private readonly apiUrl = 'https://exp.host/--/api/v2/versions';
  private cache = new Map<string, ExpoDocResult[]>();
  private cacheExpiry = 60 * 60 * 1000; // 1 hour

  async searchDocs(query: string, category?: string): Promise<ExpoDocResult[]> {
    const cacheKey = `${query}-${category || 'all'}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const results = await this.performSearch(query, category);
      this.cache.set(cacheKey, results);
      
      // Set cache expiry
      setTimeout(() => {
        this.cache.delete(cacheKey);
      }, this.cacheExpiry);

      return results;
    } catch (error) {
      console.error('Error searching Expo docs:', error);
      return this.getFallbackResults(query, category);
    }
  }

  private async performSearch(query: string, category?: string): Promise<ExpoDocResult[]> {
    const searchUrls = this.getSearchUrls(query, category);
    const results: ExpoDocResult[] = [];

    for (const { url, cat } of searchUrls) {
      try {
        const response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; MCP-UI-Bot/1.0)',
          },
          timeout: 10000,
        });

        const $ = cheerio.load(response.data);
        const docResults = this.extractDocumentation($, url, cat, query);
        results.push(...docResults);
      } catch (error) {
        console.warn(`Failed to fetch ${url}:`, error);
      }
    }

    return this.deduplicateAndRank(results, query);
  }

  private getSearchUrls(query: string, category?: string): Array<{ url: string; cat: string }> {
    const baseUrls = [
      { url: `${this.baseUrl}/versions/latest/`, cat: 'general' },
      { url: `${this.baseUrl}/versions/latest/sdk/`, cat: 'sdk' },
      { url: `${this.baseUrl}/guides/`, cat: 'guides' },
    ];

    if (category) {
      switch (category) {
        case 'components':
          return [
            { url: `${this.baseUrl}/ui-programming/`, cat: 'components' },
            { url: `${this.baseUrl}/versions/latest/react-native/`, cat: 'components' },
          ];
        case 'apis':
          return [
            { url: `${this.baseUrl}/versions/latest/sdk/`, cat: 'apis' },
          ];
        case 'guides':
          return [
            { url: `${this.baseUrl}/guides/`, cat: 'guides' },
            { url: `${this.baseUrl}/workflow/`, cat: 'guides' },
          ];
        case 'sdk':
          return [
            { url: `${this.baseUrl}/versions/latest/sdk/`, cat: 'sdk' },
          ];
        case 'cli':
          return [
            { url: `${this.baseUrl}/more/expo-cli/`, cat: 'cli' },
          ];
      }
    }

    return baseUrls;
  }

  private extractDocumentation($: cheerio.CheerioAPI, url: string, category: string, query: string): ExpoDocResult[] {
    const results: ExpoDocResult[] = [];
    
    // Extract main content sections
    $('article, .content, main').each((_: any, element: any) => {
      const $element = $(element);
      
      // Find headings and their associated content
      $element.find('h1, h2, h3').each((_: any, heading: any) => {
        const $heading = $(heading);
        const title = $heading.text().trim();
        
        if (this.isRelevant(title, query)) {
          let description = '';
          let code = '';
          let codeLanguage = 'javascript';
          
          // Get description from following paragraphs
          let $next = $heading.next();
          while ($next.length && !$next.is('h1, h2, h3')) {
            if ($next.is('p, div:not(.code-block)')) {
              description += $next.text().trim() + ' ';
            }
            if ($next.is('pre, code, .code-block') || $next.find('code').length) {
              const codeText = $next.find('code').text() || $next.text();
              if (codeText.trim()) {
                code = codeText.trim();
                // Detect language from class or context
                const langClass = $next.attr('class') || $next.find('code').attr('class') || '';
                if (langClass.includes('typescript') || langClass.includes('tsx')) {
                  codeLanguage = 'typescript';
                } else if (langClass.includes('jsx')) {
                  codeLanguage = 'jsx';
                }
              }
            }
            $next = $next.next();
          }

          if (description.trim() || code.trim()) {
            results.push({
              title,
              description: description.trim().substring(0, 300) + (description.length > 300 ? '...' : ''),
              url,
              code: code || this.generateExampleCode(title, category),
              codeLanguage,
              category,
            });
          }
        }
      });
    });

    return results;
  }

  private isRelevant(text: string, query: string): boolean {
    const queryWords = query.toLowerCase().split(/\s+/);
    const textLower = text.toLowerCase();
    
    return queryWords.some(word => 
      textLower.includes(word) || 
      this.getSynonyms(word).some(synonym => textLower.includes(synonym))
    );
  }

  private getSynonyms(word: string): string[] {
    const synonymMap: Record<string, string[]> = {
      'button': ['touchable', 'pressable', 'click'],
      'navigation': ['routing', 'navigate', 'screen', 'stack'],
      'image': ['picture', 'photo', 'img'],
      'text': ['label', 'typography', 'font'],
      'input': ['textinput', 'field', 'form'],
      'scroll': ['scrollview', 'list', 'flatlist'],
      'animation': ['animated', 'transition', 'motion'],
      'style': ['styling', 'css', 'theme'],
    };

    return synonymMap[word.toLowerCase()] || [];
  }

  private generateExampleCode(title: string, category: string): string {
    const examples: Record<string, string> = {
      'Button': `import { Button } from 'react-native';

<Button
  title="Press me"
  onPress={() => console.log('Button pressed')}
/>`,
      'StatusBar': `import { StatusBar } from 'expo-status-bar';

<StatusBar style="auto" />`,
      'LinearGradient': `import { LinearGradient } from 'expo-linear-gradient';

<LinearGradient
  colors={['#4c669f', '#3b5998', '#192f6a']}
  style={{ flex: 1 }}
>
  {/* Your content */}
</LinearGradient>`,
      'Camera': `import { Camera, CameraType } from 'expo-camera';

const [type, setType] = useState(CameraType.back);

<Camera style={{ flex: 1 }} type={type}>
  {/* Camera controls */}
</Camera>`,
      'Notifications': `import * as Notifications from 'expo-notifications';

// Request permissions
await Notifications.requestPermissionsAsync();

// Schedule notification
await Notifications.scheduleNotificationAsync({
  content: {
    title: "You've got mail!",
    body: 'Here is the notification body',
  },
  trigger: { seconds: 2 },
});`,
    };

    // Find matching example or generate generic one
    for (const [key, code] of Object.entries(examples)) {
      if (title.toLowerCase().includes(key.toLowerCase())) {
        return code;
      }
    }

    return `// Example for ${title}
import { View, Text } from 'react-native';

export default function ${title.replace(/\s+/g, '')}() {
  return (
    <View>
      <Text>${title}</Text>
    </View>
  );
}`;
  }

  private deduplicateAndRank(results: ExpoDocResult[], query: string): ExpoDocResult[] {
    const unique = new Map<string, ExpoDocResult>();
    
    for (const result of results) {
      const key = result.title + result.url;
      if (!unique.has(key)) {
        unique.set(key, result);
      }
    }

    return Array.from(unique.values())
      .sort((a, b) => {
        const aScore = this.calculateRelevanceScore(a, query);
        const bScore = this.calculateRelevanceScore(b, query);
        return bScore - aScore;
      })
      .slice(0, 10); // Limit to top 10 results
  }

  private calculateRelevanceScore(result: ExpoDocResult, query: string): number {
    const queryLower = query.toLowerCase();
    let score = 0;

    // Title relevance (highest weight)
    if (result.title.toLowerCase().includes(queryLower)) {
      score += 10;
    }

    // Exact word matches in title
    const queryWords = queryLower.split(/\s+/);
    const titleWords = result.title.toLowerCase().split(/\s+/);
    score += queryWords.filter(word => titleWords.includes(word)).length * 5;

    // Description relevance
    if (result.description.toLowerCase().includes(queryLower)) {
      score += 3;
    }

    // Code relevance
    if (result.code.toLowerCase().includes(queryLower)) {
      score += 2;
    }

    return score;
  }

  private getFallbackResults(query: string, category?: string): ExpoDocResult[] {
    // Provide hardcoded examples for common queries when API fails
    const fallbackData: Record<string, ExpoDocResult[]> = {
      'button': [
        {
          title: 'Button Component',
          description: 'A basic button component for user interactions.',
          url: 'https://docs.expo.dev/ui-programming/react-native-styling-buttons/',
          code: `import { Button } from 'react-native';\n\n<Button title="Press me" onPress={() => alert('Pressed')} />`,
          codeLanguage: 'jsx',
          category: 'components',
        },
      ],
      'navigation': [
        {
          title: 'React Navigation',
          description: 'Navigate between screens in your Expo app.',
          url: 'https://docs.expo.dev/routing/introduction/',
          code: `import { NavigationContainer } from '@react-navigation/native';\nimport { createStackNavigator } from '@react-navigation/stack';\n\nconst Stack = createStackNavigator();\n\n<NavigationContainer>\n  <Stack.Navigator>\n    <Stack.Screen name="Home" component={HomeScreen} />\n  </Stack.Navigator>\n</NavigationContainer>`,
          codeLanguage: 'jsx',
          category: 'navigation',
        },
      ],
    };

    const queryLower = query.toLowerCase();
    for (const [key, results] of Object.entries(fallbackData)) {
      if (queryLower.includes(key)) {
        return results;
      }
    }

    return [];
  }
}
