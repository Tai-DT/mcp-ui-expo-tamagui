import axios from 'axios';
// @ts-ignore - cheerio types may not be available
import * as cheerio from 'cheerio';
import type { TamaguiDocResult } from '../types/interfaces.js';

export class TamaguiDocsService {
  private readonly baseUrl = 'https://tamagui.dev';
  private cache = new Map<string, TamaguiDocResult[]>();
  private cacheExpiry = 60 * 60 * 1000; // 1 hour

  async searchDocs(query: string, category?: string): Promise<TamaguiDocResult[]> {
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
      console.error('Error searching Tamagui docs:', error);
      return this.getFallbackResults(query, category);
    }
  }

  private async performSearch(query: string, category?: string): Promise<TamaguiDocResult[]> {
    const searchUrls = this.getSearchUrls(query, category);
    const results: TamaguiDocResult[] = [];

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
      { url: `${this.baseUrl}/docs/`, cat: 'general' },
      { url: `${this.baseUrl}/docs/core/`, cat: 'core' },
      { url: `${this.baseUrl}/docs/components/`, cat: 'components' },
    ];

    if (category) {
      switch (category) {
        case 'components':
          return [
            { url: `${this.baseUrl}/docs/components/button`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/input`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/text`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/view`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/image`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/sheet`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/dialog`, cat: 'components' },
            { url: `${this.baseUrl}/docs/components/form`, cat: 'components' },
          ];
        case 'styling':
          return [
            { url: `${this.baseUrl}/docs/intro/themes`, cat: 'styling' },
            { url: `${this.baseUrl}/docs/core/styled`, cat: 'styling' },
            { url: `${this.baseUrl}/docs/core/tokens`, cat: 'styling' },
          ];
        case 'animations':
          return [
            { url: `${this.baseUrl}/docs/core/animations`, cat: 'animations' },
            { url: `${this.baseUrl}/docs/components/animate-presence`, cat: 'animations' },
          ];
        case 'themes':
          return [
            { url: `${this.baseUrl}/docs/intro/themes`, cat: 'themes' },
            { url: `${this.baseUrl}/docs/guides/theme-builder`, cat: 'themes' },
          ];
        case 'config':
          return [
            { url: `${this.baseUrl}/docs/intro/configuration`, cat: 'config' },
            { url: `${this.baseUrl}/docs/guides/setup`, cat: 'config' },
          ];
      }
    }

    return baseUrls;
  }

  private extractDocumentation($: cheerio.CheerioAPI, url: string, category: string, query: string): TamaguiDocResult[] {
    const results: TamaguiDocResult[] = [];
    
    // Extract component documentation
    $('article, .content, main, [data-component]').each((_: any, element: any) => {
      const $element = $(element);
      
      // Find component headings and documentation
      $element.find('h1, h2, h3').each((_: any, heading: any) => {
        const $heading = $(heading);
        const title = $heading.text().trim();
        
        if (this.isRelevant(title, query)) {
          let description = '';
          let example = '';
          let props: string[] = [];
          let usage = '';
          
          // Get content after heading
          let $next = $heading.next();
          while ($next.length && !$next.is('h1, h2, h3')) {
            // Description
            if ($next.is('p, div:not(.code-block, .props)')) {
              const text = $next.text().trim();
              if (text && !description) {
                description = text;
              }
            }
            
            // Code examples
            if ($next.is('pre, .code-block') || $next.find('pre, code').length) {
              const codeText = $next.find('code').text() || $next.text();
              if (codeText.trim() && codeText.includes('<')) {
                example = codeText.trim();
              }
            }
            
            // Props table
            if ($next.hasClass('props') || $next.find('table').length) {
              $next.find('tr').each((_: any, row: any) => {
                const $row = $(row);
                const propName = $row.find('td:first').text().trim();
                if (propName && !propName.toLowerCase().includes('prop')) {
                  props.push(propName);
                }
              });
            }
            
            $next = $next.next();
          }

          // Generate example if none found
          if (!example) {
            example = this.generateTamaguiExample(title, category);
          }

          if (description || example) {
            results.push({
              title,
              description: description.substring(0, 300) + (description.length > 300 ? '...' : ''),
              url,
              example,
              props: props.length > 0 ? props : undefined,
              category,
              usage: this.generateUsageExample(title),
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
      this.getTamaguiSynonyms(word).some(synonym => textLower.includes(synonym))
    );
  }

  private getTamaguiSynonyms(word: string): string[] {
    const synonymMap: Record<string, string[]> = {
      'button': ['pressable', 'touchable', 'click'],
      'input': ['textinput', 'field', 'form'],
      'text': ['label', 'typography', 'heading'],
      'view': ['container', 'box', 'stack'],
      'image': ['picture', 'img', 'avatar'],
      'sheet': ['modal', 'bottomsheet', 'overlay'],
      'dialog': ['modal', 'popup', 'alert'],
      'animation': ['animated', 'transition', 'motion'],
      'theme': ['styling', 'colors', 'tokens'],
      'form': ['input', 'field', 'validation'],
    };

    return synonymMap[word.toLowerCase()] || [];
  }

  private generateTamaguiExample(title: string, category: string): string {
    const examples: Record<string, string> = {
      'Button': `import { Button } from '@tamagui/core'

<Button
  size="$4"
  theme="active"
  onPress={() => console.log('pressed')}
>
  Press me
</Button>`,
      
      'Input': `import { Input } from '@tamagui/core'

<Input
  size="$4"
  placeholder="Enter text..."
  value={value}
  onChangeText={setValue}
/>`,
      
      'Text': `import { Text } from '@tamagui/core'

<Text
  fontSize="$6"
  fontWeight="bold"
  color="$color"
>
  Hello Tamagui
</Text>`,
      
      'View': `import { View } from '@tamagui/core'

<View
  backgroundColor="$background"
  padding="$4"
  borderRadius="$4"
>
  {children}
</View>`,
      
      'Stack': `import { YStack, XStack } from '@tamagui/core'

<YStack space="$4" padding="$4">
  <Text>Item 1</Text>
  <Text>Item 2</Text>
</YStack>`,
      
      'Sheet': `import { Sheet } from '@tamagui/sheet'

<Sheet modal open={open} onOpenChange={setOpen}>
  <Sheet.Overlay />
  <Sheet.Frame>
    <Sheet.Handle />
    <YStack padding="$4">
      <Text>Sheet content</Text>
    </YStack>
  </Sheet.Frame>
</Sheet>`,
      
      'Dialog': `import { Dialog } from '@tamagui/dialog'

<Dialog modal>
  <Dialog.Trigger asChild>
    <Button>Open Dialog</Button>
  </Dialog.Trigger>
  
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
      <Dialog.Title>Dialog Title</Dialog.Title>
      <Dialog.Description>
        Dialog description
      </Dialog.Description>
      <Dialog.Close asChild>
        <Button>Close</Button>
      </Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog>`,
      
      'Form': `import { Form } from '@tamagui/form'

<Form onSubmit={handleSubmit}>
  <Form.Field name="email">
    <Form.Label>Email</Form.Label>
    <Input placeholder="Email" />
    <Form.Message match="valueMissing">
      Please enter your email
    </Form.Message>
  </Form.Field>
  
  <Form.Submit asChild>
    <Button>Submit</Button>
  </Form.Submit>
</Form>`,
      
      'Image': `import { Image } from '@tamagui/image'

<Image
  source={{ uri: 'https://placekitten.com/200/200' }}
  width={200}
  height={200}
  borderRadius="$4"
/>`,
      
      'Switch': `import { Switch } from '@tamagui/switch'

<Switch size="$4" checked={checked} onCheckedChange={setChecked}>
  <Switch.Thumb animation="bouncy" />
</Switch>`,
      
      'Slider': `import { Slider } from '@tamagui/slider'

<Slider
  size="$4"
  width={200}
  defaultValue={[50]}
  max={100}
  step={1}
>
  <Slider.Track>
    <Slider.TrackActive />
  </Slider.Track>
  <Slider.Thumb circular index={0} />
</Slider>`,
    };

    // Find matching example
    for (const [key, code] of Object.entries(examples)) {
      if (title.toLowerCase().includes(key.toLowerCase())) {
        return code;
      }
    }

    // Generate generic example
    const componentName = title.replace(/\s+/g, '');
    return `import { ${componentName} } from '@tamagui/core'

<${componentName}
  size="$4"
  theme="active"
>
  ${componentName} content
</${componentName}>`;
  }

  private generateUsageExample(title: string): string {
    const usageExamples: Record<string, string> = {
      'Button': 'Use for primary actions, form submissions, and interactive elements.',
      'Input': 'Use for text input, search fields, and form data collection.',
      'Text': 'Use for displaying text content with consistent typography.',
      'View': 'Use as a container for other components with styling.',
      'Stack': 'Use for laying out components vertically (YStack) or horizontally (XStack).',
      'Sheet': 'Use for bottom sheets, modals, and overlay content.',
      'Dialog': 'Use for confirmations, alerts, and modal dialogs.',
      'Form': 'Use for structured data input with validation.',
      'Image': 'Use for displaying images with responsive sizing.',
      'Switch': 'Use for boolean toggles and settings.',
      'Slider': 'Use for selecting values from a range.',
    };

    for (const [key, usage] of Object.entries(usageExamples)) {
      if (title.toLowerCase().includes(key.toLowerCase())) {
        return usage;
      }
    }

    return 'A versatile Tamagui component for building modern UIs.';
  }

  private deduplicateAndRank(results: TamaguiDocResult[], query: string): TamaguiDocResult[] {
    const unique = new Map<string, TamaguiDocResult>();
    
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
      .slice(0, 10);
  }

  private calculateRelevanceScore(result: TamaguiDocResult, query: string): number {
    const queryLower = query.toLowerCase();
    let score = 0;

    // Title relevance
    if (result.title.toLowerCase().includes(queryLower)) {
      score += 10;
    }

    // Exact word matches
    const queryWords = queryLower.split(/\s+/);
    const titleWords = result.title.toLowerCase().split(/\s+/);
    score += queryWords.filter(word => titleWords.includes(word)).length * 5;

    // Description relevance
    if (result.description.toLowerCase().includes(queryLower)) {
      score += 3;
    }

    // Example relevance
    if (result.example.toLowerCase().includes(queryLower)) {
      score += 2;
    }

    return score;
  }

  private getFallbackResults(query: string, category?: string): TamaguiDocResult[] {
    const fallbackData: Record<string, TamaguiDocResult[]> = {
      'button': [
        {
          title: 'Button',
          description: 'A customizable button component with theme support.',
          url: 'https://tamagui.dev/docs/components/button',
          example: this.generateTamaguiExample('Button', 'components'),
          props: ['size', 'theme', 'variant', 'onPress', 'disabled'],
          category: 'components',
          usage: this.generateUsageExample('Button'),
        },
      ],
      'input': [
        {
          title: 'Input',
          description: 'A text input component with styling and validation support.',
          url: 'https://tamagui.dev/docs/components/input',
          example: this.generateTamaguiExample('Input', 'components'),
          props: ['size', 'placeholder', 'value', 'onChangeText', 'disabled'],
          category: 'components',
          usage: this.generateUsageExample('Input'),
        },
      ],
      'text': [
        {
          title: 'Text',
          description: 'A text component with typography system integration.',
          url: 'https://tamagui.dev/docs/components/text',
          example: this.generateTamaguiExample('Text', 'components'),
          props: ['fontSize', 'fontWeight', 'color', 'textAlign'],
          category: 'components',
          usage: this.generateUsageExample('Text'),
        },
      ],
      'view': [
        {
          title: 'View',
          description: 'A container component for building layouts.',
          url: 'https://tamagui.dev/docs/components/view',
          example: this.generateTamaguiExample('View', 'components'),
          props: ['backgroundColor', 'padding', 'margin', 'borderRadius'],
          category: 'components',
          usage: this.generateUsageExample('View'),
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
