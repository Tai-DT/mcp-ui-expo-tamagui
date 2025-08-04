import { ExpoDocsService } from './ExpoDocsService.js';
import { TamaguiDocsService } from './TamaguiDocsService.js';
import { GeminiService } from './GeminiService.js';
import type { 
  ComponentResult, 
  OptimizationResult, 
  ThemeConfigResult,
  ExpoDocResult,
  TamaguiDocResult,
  ComponentSuggestion
} from '../types/interfaces.js';

// Keep legacy interface for backward compatibility
export interface GeneratedComponent extends ComponentResult {
  testCode?: string;
}

export class ComponentGenerator {
  constructor(
    private expoDocsService: ExpoDocsService,
    private tamaguiDocsService: TamaguiDocsService,
    private geminiService: GeminiService
  ) {}

  async generateComponent(args: {
    description: string;
    componentType: 'screen' | 'component' | 'layout' | 'form' | 'navigation';
    style?: string;
    features?: string[];
    platform?: string;
  }): Promise<GeneratedComponent> {
    try {
      // Get AI suggestions for the component
      const suggestions = await this.geminiService.getComponentSuggestions({
        requirement: args.description,
        context: `Component type: ${args.componentType}, Style: ${args.style || 'modern'}, Platform: ${args.platform || 'universal'}`,
        preferences: {
          complexity: 'medium',
          accessibility: true,
          performance: true,
        },
      });

      // Get relevant documentation
      const expoResults = await this.expoDocsService.searchDocs(args.description, 'components');
      const tamaguiResults = await this.tamaguiDocsService.searchDocs(args.description, 'components');

      // Generate component based on type
      return this.generateComponentByType(args, suggestions[0], expoResults, tamaguiResults);
    } catch (error) {
      console.error('Error generating component:', error);
      return this.generateFallbackComponent(args);
    }
  }

  async optimizeComponent(args: {
    code: string;
    optimizationGoals?: string[];
    targetPlatform?: string;
  }): Promise<OptimizationResult> {
    try {
      const goals = args.optimizationGoals || ['performance', 'accessibility', 'readability'];
      const analysis = await this.geminiService.analyzeComponentCode(args.code, goals);

      return {
        issues: analysis.issues,
        optimizedCode: analysis.optimizedCode,
        improvements: analysis.suggestions,
        performanceImpact: this.calculatePerformanceImpact(args.code, analysis.optimizedCode),
        recommendations: this.generateRecommendations(args.code, args.targetPlatform),
      };
    } catch (error) {
      console.error('Error optimizing component:', error);
      return this.generateFallbackOptimization(args.code);
    }
  }

  async createThemeConfig(args: {
    colorScheme: string;
    primaryColor?: string;
    designSystem?: string;
    components?: string[];
  }): Promise<ThemeConfigResult> {
    try {
      const themeConfig = await this.geminiService.generateThemeConfig(args);

      return {
        config: themeConfig.config,
        setup: this.generateSetupInstructions(),
        examples: this.generateThemeExamples(args),
        customizationTips: themeConfig.customizationTips,
      };
    } catch (error) {
      console.error('Error creating theme config:', error);
      return this.generateFallbackThemeConfig(args);
    }
  }

  private generateComponentByType(
    args: any,
    suggestion: ComponentSuggestion,
    expoResults: ExpoDocResult[],
    tamaguiResults: TamaguiDocResult[]
  ): GeneratedComponent {
    switch (args.componentType) {
      case 'screen':
        return this.generateScreenComponent(args, suggestion, expoResults, tamaguiResults);
      case 'component':
        return this.generateUIComponent(args, suggestion, expoResults, tamaguiResults);
      case 'layout':
        return this.generateLayoutComponent(args, suggestion, expoResults, tamaguiResults);
      case 'form':
        return this.generateFormComponent(args, suggestion, expoResults, tamaguiResults);
      case 'navigation':
        return this.generateNavigationComponent(args, suggestion, expoResults, tamaguiResults);
      default:
        return this.generateUIComponent(args, suggestion, expoResults, tamaguiResults);
    }
  }

  private generateScreenComponent(args: any, suggestion: ComponentSuggestion, expoResults: ExpoDocResult[], tamaguiResults: TamaguiDocResult[]): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Screen');
    
    const code = `import React, { useState, useEffect } from 'react';
import { ScrollView, RefreshControl } from 'react-native';
import { 
  YStack, 
  XStack, 
  View, 
  Text, 
  Button, 
  Spinner,
  SafeAreaView 
} from '@tamagui/core';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ${componentName}Props {
  // Add props as needed
}

export default function ${componentName}({ }: ${componentName}Props) {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Initialize screen data
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load screen data
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View flex={1} justifyContent="center" alignItems="center">
        <Spinner size="large" color="$blue10" />
        <Text marginTop="$4">Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView flex={1} paddingTop={insets.top}>
      <StatusBar style="${args.style === 'dark' ? 'light' : 'auto'}" />
      
      <ScrollView
        flex={1}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <YStack flex={1} padding="$4" space="$4">
          <Text 
            fontSize="$8" 
            fontWeight="bold" 
            textAlign="center"
            marginBottom="$4"
          >
            ${componentName.replace('Screen', '')}
          </Text>

          {/* Screen content */}
          <View
            backgroundColor="$background"
            borderRadius="$4"
            padding="$4"
            shadowOffset={{ width: 0, height: 2 }}
            shadowRadius={4}
            shadowOpacity={0.1}
          >
            <Text fontSize="$6" marginBottom="$3">
              Welcome to ${componentName.replace('Screen', '')}
            </Text>
            
            <Text color="$gray11" marginBottom="$4">
              ${args.description}
            </Text>

            <XStack space="$3" justifyContent="center">
              <Button
                theme="active"
                size="$4"
                onPress={() => console.log('Primary action')}
              >
                Primary Action
              </Button>
              
              <Button
                variant="outlined"
                size="$4"
                onPress={() => console.log('Secondary action')}
              >
                Secondary
              </Button>
            </XStack>
          </View>

          {/* Additional content sections */}
          <YStack space="$3">
            ${this.generateAdditionalSections(args.features)}
          </YStack>
        </YStack>
      </ScrollView>
    </SafeAreaView>
  );
}`;

    return {
      code,
      usage: `import ${componentName} from './${componentName}';

// Usage in navigation
<Stack.Screen 
  name="${componentName}" 
  component={${componentName}} 
  options={{ 
    title: '${componentName.replace('Screen', '')}',
    headerShown: false 
  }} 
/>`,
      dependencies: [
        '@tamagui/core',
        'expo-linear-gradient',
        'expo-status-bar',
        'react-native-safe-area-context',
      ],
      notes: `
Screen component with:
- Loading states and refresh control
- Safe area handling
- Responsive layout
- Accessibility support
- Error boundaries recommended for production
`,
      testCode: this.generateTestCode(componentName, 'screen'),
    };
  }

  private generateUIComponent(args: any, suggestion: ComponentSuggestion, expoResults: ExpoDocResult[], tamaguiResults: TamaguiDocResult[]): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Component');
    
    const code = `import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  Button, 
  YStack, 
  XStack,
  styled,
  TamaguiComponent 
} from '@tamagui/core';
import { useTheme } from '@tamagui/core';
import { Pressable } from 'react-native';

// Styled component with theme support
const StyledContainer = styled(View, {
  padding: '$4',
  borderRadius: '$4',
  backgroundColor: '$background',
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 4,
  shadowOpacity: 0.1,
  
  variants: {
    variant: {
      default: {
        borderWidth: 1,
        borderColor: '$borderColor',
      },
      elevated: {
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        shadowOpacity: 0.15,
      },
      outlined: {
        borderWidth: 2,
        borderColor: '$blue8',
      },
    },
    size: {
      small: {
        padding: '$2',
      },
      medium: {
        padding: '$4',
      },
      large: {
        padding: '$6',
      },
    },
  } as const,

  defaultVariants: {
    variant: 'default',
    size: 'medium',
  },
});

export interface ${componentName}Props {
  variant?: 'default' | 'elevated' | 'outlined';
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
  testID?: string;
}

export default function ${componentName}({
  variant = 'default',
  size = 'medium',
  onPress,
  disabled = false,
  children,
  testID,
}: ${componentName}Props) {
  const theme = useTheme();
  const [pressed, setPressed] = useState(false);

  const handlePress = useCallback(() => {
    if (!disabled && onPress) {
      onPress();
    }
  }, [disabled, onPress]);

  return (
    <StyledContainer
      variant={variant}
      size={size}
      opacity={disabled ? 0.5 : 1}
      testID={testID}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        disabled={disabled}
        style={{
          opacity: pressed ? 0.8 : 1,
        }}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
      >
        <YStack space="$3" alignItems="center">
          <Text 
            fontSize="$6" 
            fontWeight="600"
            color={disabled ? '$gray9' : '$color'}
          >
            ${componentName}
          </Text>
          
          {children && (
            <View>
              {children}
            </View>
          )}
          
          <Text 
            fontSize="$4" 
            color="$gray11"
            textAlign="center"
          >
            ${args.description}
          </Text>
        </YStack>
      </Pressable>
    </StyledContainer>
  );
}

// Export styled component for advanced usage
export { StyledContainer as ${componentName}Container };`;

    return {
      code,
      usage: `import ${componentName} from './${componentName}';

// Basic usage
<${componentName} 
  onPress={() => console.log('Pressed')}
>
  Content here
</${componentName}>

// With variants
<${componentName} 
  variant="elevated"
  size="large"
  onPress={handlePress}
/>

// Disabled state
<${componentName} 
  disabled
  onPress={handlePress}
/>`,
      dependencies: [
        '@tamagui/core',
        'react-native',
      ],
      notes: `
Component features:
- Theme integration with variants
- Accessibility support
- Press states and feedback
- TypeScript support
- Customizable styling
- Test-friendly props
`,
      testCode: this.generateTestCode(componentName, 'component'),
    };
  }

  private generateLayoutComponent(args: any, suggestion: ComponentSuggestion, expoResults: ExpoDocResult[], tamaguiResults: TamaguiDocResult[]): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Layout');
    
    const code = `import React from 'react';
import { 
  View, 
  YStack, 
  XStack, 
  ScrollView,
  SafeAreaView,
  styled 
} from '@tamagui/core';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const LayoutContainer = styled(View, {
  flex: 1,
  backgroundColor: '$background',
  
  variants: {
    padding: {
      none: {
        padding: 0,
      },
      small: {
        padding: '$2',
      },
      medium: {
        padding: '$4',
      },
      large: {
        padding: '$6',
      },
    },
    scrollable: {
      true: {},
      false: {},
    },
  } as const,

  defaultVariants: {
    padding: 'medium',
    scrollable: false,
  },
});

export interface ${componentName}Props {
  children: React.ReactNode;
  padding?: 'none' | 'small' | 'medium' | 'large';
  scrollable?: boolean;
  safeArea?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  testID?: string;
}

export default function ${componentName}({
  children,
  padding = 'medium',
  scrollable = false,
  safeArea = true,
  header,
  footer,
  testID,
}: ${componentName}Props) {
  const insets = useSafeAreaInsets();

  const content = (
    <LayoutContainer 
      padding={padding}
      scrollable={scrollable}
      testID={testID}
    >
      {header && (
        <View 
          paddingBottom="$4"
          borderBottomWidth={1}
          borderBottomColor="$borderColor"
          marginBottom="$4"
        >
          {header}
        </View>
      )}

      <View flex={1}>
        {scrollable ? (
          <ScrollView 
            flex={1}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: footer ? insets.bottom : 0,
            }}
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </View>

      {footer && (
        <View 
          paddingTop="$4"
          borderTopWidth={1}
          borderTopColor="$borderColor"
          marginTop="$4"
        >
          {footer}
        </View>
      )}
    </LayoutContainer>
  );

  if (safeArea) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        {content}
      </SafeAreaView>
    );
  }

  return content;
}

// Utility components
export const ${componentName}Header = styled(View, {
  paddingVertical: '$4',
  paddingHorizontal: '$4',
  backgroundColor: '$background',
  borderBottomWidth: 1,
  borderBottomColor: '$borderColor',
});

export const ${componentName}Footer = styled(View, {
  paddingVertical: '$4',
  paddingHorizontal: '$4',
  backgroundColor: '$background',
  borderTopWidth: 1,
  borderTopColor: '$borderColor',
});

export const ${componentName}Content = styled(YStack, {
  flex: 1,
  space: '$4',
});`;

    return {
      code,
      usage: `import ${componentName} from './${componentName}';
import { Text, Button } from '@tamagui/core';

// Basic layout
<${componentName}>
  <Text>Content here</Text>
</${componentName}>

// With header and footer
<${componentName}
  scrollable
  header={
    <Text fontSize="$8" fontWeight="bold">
      Page Title
    </Text>
  }
  footer={
    <Button>Action Button</Button>
  }
>
  <Text>Main content</Text>
</${componentName}>

// Custom padding
<${componentName} padding="large">
  <Text>Spacious content</Text>
</${componentName}>`,
      dependencies: [
        '@tamagui/core',
        'react-native-safe-area-context',
      ],
      notes: `
Layout features:
- Flexible header/footer system
- Safe area handling
- Scrollable content option
- Consistent spacing
- Responsive design
- Customizable padding
`,
      testCode: this.generateTestCode(componentName, 'layout'),
    };
  }

  private generateFormComponent(args: any, suggestion: ComponentSuggestion, expoResults: ExpoDocResult[], tamaguiResults: TamaguiDocResult[]): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Form');
    
    const code = `import React, { useState, useCallback } from 'react';
import { 
  YStack, 
  XStack, 
  View, 
  Text, 
  Button, 
  Input,
  Label,
  Form,
  Fieldset,
  Switch,
  TextArea,
  Spinner
} from '@tamagui/core';
import { useForm, Controller } from 'react-hook-form';
import { Alert } from 'react-native';

export interface ${componentName}Data {
  // Define form data structure
  [key: string]: any;
}

export interface ${componentName}Props {
  onSubmit: (data: ${componentName}Data) => Promise<void> | void;
  onCancel?: () => void;
  initialData?: Partial<${componentName}Data>;
  disabled?: boolean;
  testID?: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function ${componentName}({
  onSubmit,
  onCancel,
  initialData = {},
  disabled = false,
  testID,
}: ${componentName}Props) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const {
    control,
    handleSubmit,
    formState: { isValid, isDirty },
    reset,
    watch,
  } = useForm<${componentName}Data>({
    defaultValues: initialData,
    mode: 'onChange',
  });

  const watchedValues = watch();

  const validateForm = (data: ${componentName}Data): FormErrors => {
    const newErrors: FormErrors = {};
    
    // Add validation rules
    if (!data.email) {
      newErrors.email = 'Email is required';
    } else if (!/\\S+@\\S+\\.\\S+/.test(data.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!data.name) {
      newErrors.name = 'Name is required';
    }
    
    return newErrors;
  };

  const handleFormSubmit = useCallback(async (data: ${componentName}Data) => {
    setLoading(true);
    setErrors({});
    
    try {
      // Validate form
      const validationErrors = validateForm(data);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      // Submit form
      await onSubmit(data);
      
      Alert.alert('Success', 'Form submitted successfully!');
      reset();
    } catch (error) {
      console.error('Form submission error:', error);
      Alert.alert('Error', 'Failed to submit form. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [onSubmit, reset]);

  const handleCancel = useCallback(() => {
    if (onCancel) {
      onCancel();
    } else {
      reset();
    }
  }, [onCancel, reset]);

  return (
    <Form onSubmit={handleSubmit(handleFormSubmit)} testID={testID}>
      <YStack space="$4" padding="$4">
        {/* Form Title */}
        <Text fontSize="$8" fontWeight="bold" textAlign="center">
          ${componentName.replace('Form', '')} Form
        </Text>

        {/* Form Fields */}
        <Fieldset>
          <YStack space="$3">
            {/* Name Field */}
            <YStack space="$2">
              <Label htmlFor="name">Name *</Label>
              <Controller
                control={control}
                name="name"
                rules={{ required: 'Name is required' }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    disabled={disabled || loading}
                    borderColor={errors.name ? '$red8' : '$borderColor'}
                  />
                )}
              />
              {errors.name && (
                <Text color="$red10" fontSize="$3">
                  {errors.name}
                </Text>
              )}
            </YStack>

            {/* Email Field */}
            <YStack space="$2">
              <Label htmlFor="email">Email *</Label>
              <Controller
                control={control}
                name="email"
                rules={{ 
                  required: 'Email is required',
                  pattern: {
                    value: /\\S+@\\S+\\.\\S+/,
                    message: 'Invalid email format'
                  }
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    id="email"
                    placeholder="Enter your email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    disabled={disabled || loading}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    borderColor={errors.email ? '$red8' : '$borderColor'}
                  />
                )}
              />
              {errors.email && (
                <Text color="$red10" fontSize="$3">
                  {errors.email}
                </Text>
              )}
            </YStack>

            {/* Message Field */}
            <YStack space="$2">
              <Label htmlFor="message">Message</Label>
              <Controller
                control={control}
                name="message"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextArea
                    id="message"
                    placeholder="Enter your message"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    disabled={disabled || loading}
                    numberOfLines={4}
                  />
                )}
              />
            </YStack>

            {/* Consent Switch */}
            <XStack space="$3" alignItems="center">
              <Controller
                control={control}
                name="consent"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    checked={value}
                    onCheckedChange={onChange}
                    disabled={disabled || loading}
                  />
                )}
              />
              <Text flex={1} fontSize="$4">
                I agree to the terms and conditions
              </Text>
            </XStack>
          </YStack>
        </Fieldset>

        {/* Form Actions */}
        <XStack space="$3" justifyContent="center">
          <Button
            variant="outlined"
            onPress={handleCancel}
            disabled={loading}
            flex={1}
          >
            Cancel
          </Button>
          
          <Form.Submit asChild>
            <Button
              theme="active"
              disabled={!isValid || loading || disabled}
              flex={1}
              icon={loading ? <Spinner /> : undefined}
            >
              {loading ? 'Submitting...' : 'Submit'}
            </Button>
          </Form.Submit>
        </XStack>

        {/* Debug Info (Development only) */}
        {__DEV__ && (
          <View 
            backgroundColor="$gray2" 
            padding="$3" 
            borderRadius="$3"
            marginTop="$4"
          >
            <Text fontSize="$3" color="$gray11">
              Form State: Valid: {isValid ? 'Yes' : 'No'}, 
              Dirty: {isDirty ? 'Yes' : 'No'}
            </Text>
            <Text fontSize="$2" color="$gray10" marginTop="$2">
              Values: {JSON.stringify(watchedValues, null, 2)}
            </Text>
          </View>
        )}
      </YStack>
    </Form>
  );
}`;

    return {
      code,
      usage: `import ${componentName} from './${componentName}';

// Basic usage
<${componentName}
  onSubmit={async (data) => {
    console.log('Form data:', data);
    // Handle form submission
  }}
  onCancel={() => {
    console.log('Form cancelled');
  }}
/>

// With initial data
<${componentName}
  initialData={{
    name: 'John Doe',
    email: 'john@example.com',
  }}
  onSubmit={handleSubmit}
/>

// Disabled state
<${componentName}
  disabled
  onSubmit={handleSubmit}
/>`,
      dependencies: [
        '@tamagui/core',
        'react-hook-form',
        'react-native',
      ],
      notes: `
Form features:
- React Hook Form integration
- Real-time validation
- Accessibility support
- Loading states
- Error handling
- TypeScript support
- Responsive design
`,
      testCode: this.generateTestCode(componentName, 'form'),
    };
  }

  private generateNavigationComponent(args: any, suggestion: ComponentSuggestion, expoResults: ExpoDocResult[], tamaguiResults: TamaguiDocResult[]): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Navigation');
    
    const code = `import React, { useState } from 'react';
import { 
  XStack, 
  YStack, 
  View, 
  Text, 
  Button,
  ScrollView,
  styled 
} from '@tamagui/core';
import { Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const NavContainer = styled(View, {
  backgroundColor: '$background',
  borderBottomWidth: 1,
  borderBottomColor: '$borderColor',
  
  variants: {
    position: {
      top: {
        paddingTop: '$4',
      },
      bottom: {
        paddingBottom: '$4',
        borderBottomWidth: 0,
        borderTopWidth: 1,
        borderTopColor: '$borderColor',
      },
    },
    variant: {
      primary: {
        backgroundColor: '$blue9',
      },
      secondary: {
        backgroundColor: '$gray3',
      },
      transparent: {
        backgroundColor: 'transparent',
        borderBottomWidth: 0,
      },
    },
  } as const,

  defaultVariants: {
    position: 'top',
    variant: 'primary',
  },
});

const NavItem = styled(Pressable, {
  paddingHorizontal: '$4',
  paddingVertical: '$3',
  borderRadius: '$3',
  minWidth: 80,
  alignItems: 'center',
  justifyContent: 'center',
  
  variants: {
    active: {
      true: {
        backgroundColor: '$blue8',
      },
      false: {
        backgroundColor: 'transparent',
      },
    },
    size: {
      small: {
        paddingHorizontal: '$2',
        paddingVertical: '$2',
      },
      medium: {
        paddingHorizontal: '$3',
        paddingVertical: '$3',
      },
      large: {
        paddingHorizontal: '$4',
        paddingVertical: '$4',
      },
    },
  } as const,

  defaultVariants: {
    active: false,
    size: 'medium',
  },
});

export interface NavItem {
  id: string;
  label: string;
  screen?: string;
  onPress?: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface ${componentName}Props {
  items: NavItem[];
  activeItem?: string;
  position?: 'top' | 'bottom';
  variant?: 'primary' | 'secondary' | 'transparent';
  scrollable?: boolean;
  onItemPress?: (item: NavItem) => void;
  testID?: string;
}

export default function ${componentName}({
  items,
  activeItem,
  position = 'top',
  variant = 'primary',
  scrollable = false,
  onItemPress,
  testID,
}: ${componentName}Props) {
  const navigation = useNavigation();
  const [pressedItem, setPressedItem] = useState<string | null>(null);

  const handleItemPress = (item: NavItem) => {
    if (item.disabled) return;

    if (item.onPress) {
      item.onPress();
    } else if (item.screen) {
      navigation.navigate(item.screen as never);
    }

    if (onItemPress) {
      onItemPress(item);
    }
  };

  const renderNavItem = (item: NavItem) => {
    const isActive = activeItem === item.id;
    const isPressed = pressedItem === item.id;

    return (
      <NavItem
        key={item.id}
        active={isActive}
        onPress={() => handleItemPress(item)}
        onPressIn={() => setPressedItem(item.id)}
        onPressOut={() => setPressedItem(null)}
        disabled={item.disabled}
        style={{
          opacity: item.disabled ? 0.5 : isPressed ? 0.8 : 1,
        }}
        accessibilityRole="tab"
        accessibilityState={{ 
          selected: isActive,
          disabled: item.disabled 
        }}
        accessibilityLabel={item.label}
      >
        <YStack space="$1" alignItems="center">
          {item.icon && (
            <View>{item.icon}</View>
          )}
          <Text
            fontSize="$4"
            fontWeight={isActive ? 'bold' : 'normal'}
            color={
              variant === 'primary' 
                ? isActive ? '$white' : '$gray11'
                : isActive ? '$blue11' : '$gray11'
            }
          >
            {item.label}
          </Text>
        </YStack>
      </NavItem>
    );
  };

  const navContent = (
    <XStack
      space="$2"
      alignItems="center"
      justifyContent={scrollable ? 'flex-start' : 'space-around'}
      paddingHorizontal="$4"
      paddingVertical="$3"
    >
      {items.map(renderNavItem)}
    </XStack>
  );

  return (
    <NavContainer 
      position={position} 
      variant={variant}
      testID={testID}
    >
      {scrollable ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
          }}
        >
          {navContent}
        </ScrollView>
      ) : (
        navContent
      )}
    </NavContainer>
  );
}

// Utility function to create navigation items
export const createNavItem = (
  id: string,
  label: string,
  screen?: string,
  options?: Partial<NavItem>
): NavItem => ({
  id,
  label,
  screen,
  ...options,
});

// Common navigation presets
export const commonNavItems: NavItem[] = [
  createNavItem('home', 'Home', 'HomeScreen'),
  createNavItem('search', 'Search', 'SearchScreen'),
  createNavItem('profile', 'Profile', 'ProfileScreen'),
  createNavItem('settings', 'Settings', 'SettingsScreen'),
];`;

    return {
      code,
      usage: `import ${componentName}, { createNavItem } from './${componentName}';

// Basic usage
<${componentName}
  items={[
    createNavItem('tab1', 'Tab 1', 'Screen1'),
    createNavItem('tab2', 'Tab 2', 'Screen2'),
    createNavItem('tab3', 'Tab 3', 'Screen3'),
  ]}
  activeItem="tab1"
  onItemPress={(item) => console.log('Pressed:', item.label)}
/>

// Bottom navigation
<${componentName}
  items={navItems}
  position="bottom"
  variant="secondary"
  activeItem={currentTab}
/>

// Scrollable navigation
<${componentName}
  items={manyItems}
  scrollable
  onItemPress={handleNavigation}
/>`,
      dependencies: [
        '@tamagui/core',
        '@react-navigation/native',
        'react-native',
      ],
      notes: `
Navigation features:
- React Navigation integration
- Flexible positioning (top/bottom)
- Scrollable support for many items
- Active state management
- Accessibility support
- Custom press handlers
- Icon support
- Multiple variants
`,
      testCode: this.generateTestCode(componentName, 'navigation'),
    };
  }

  private generateComponentName(description: string, suffix: string): string {
    // Extract key words from description and create a component name
    const words = description
      .replace(/[^a-zA-Z\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .slice(0, 3);

    if (words.length === 0) {
      return `Custom${suffix}`;
    }

    const baseName = words.join('');
    return baseName.endsWith(suffix) ? baseName : `${baseName}${suffix}`;
  }

  private generateAdditionalSections(features?: string[]): string {
    if (!features || features.length === 0) {
      return `<View
              backgroundColor="$gray2"
              padding="$4"
              borderRadius="$4"
            >
              <Text fontSize="$5" fontWeight="600" marginBottom="$2">
                Features
              </Text>
              <Text color="$gray11">
                Add your content here
              </Text>
            </View>`;
    }

    return features.map(feature => `
            <View
              backgroundColor="$gray2"
              padding="$4"
              borderRadius="$4"
            >
              <Text fontSize="$5" fontWeight="600" marginBottom="$2">
                ${feature}
              </Text>
              <Text color="$gray11">
                Implementation for ${feature}
              </Text>
            </View>`).join('\n            ');
  }

  private generateTestCode(componentName: string, type: string): string {
    return `import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { TamaguiProvider } from '@tamagui/core';
import ${componentName} from './${componentName}';

// Mock any required dependencies
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <TamaguiProvider>
    {children}
  </TamaguiProvider>
);

describe('${componentName}', () => {
  it('renders correctly', () => {
    const { getByText } = render(
      <TestWrapper>
        <${componentName} ${type === 'form' ? 'onSubmit={() => {}}' : ''} />
      </TestWrapper>
    );
    
    expect(getByText('${componentName.replace(/Screen|Component|Form|Layout|Navigation/g, '')}')).toBeTruthy();
  });

  ${type === 'form' ? `
  it('handles form submission', async () => {
    const mockSubmit = jest.fn();
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <${componentName} onSubmit={mockSubmit} />
      </TestWrapper>
    );

    // Fill form fields
    fireEvent.changeText(getByPlaceholderText('Enter your name'), 'Test Name');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'test@example.com');

    // Submit form
    fireEvent.press(getByText('Submit'));

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Name',
          email: 'test@example.com',
        })
      );
    });
  });
  ` : ''}

  ${type === 'component' ? `
  it('handles press events', () => {
    const mockPress = jest.fn();
    const { getByRole } = render(
      <TestWrapper>
        <${componentName} onPress={mockPress} />
      </TestWrapper>
    );

    fireEvent.press(getByRole('button'));
    expect(mockPress).toHaveBeenCalled();
  });
  ` : ''}

  it('applies accessibility props correctly', () => {
    const { getByTestId } = render(
      <TestWrapper>
        <${componentName} testID="test-component" />
      </TestWrapper>
    );

    const component = getByTestId('test-component');
    expect(component).toBeTruthy();
  });
});`;
  }

  private calculatePerformanceImpact(originalCode: string, optimizedCode: string): string {
    // Simple heuristic to calculate performance impact
    const originalLines = originalCode.split('\n').length;
    const optimizedLines = optimizedCode.split('\n').length;
    
    const hasUseMemo = optimizedCode.includes('useMemo');
    const hasUseCallback = optimizedCode.includes('useCallback');
    const hasLazyLoading = optimizedCode.includes('lazy') || optimizedCode.includes('Suspense');
    
    let impact = 'Minimal';
    let score = 0;
    
    if (hasUseMemo) score += 2;
    if (hasUseCallback) score += 2;
    if (hasLazyLoading) score += 3;
    if (optimizedLines < originalLines) score += 1;
    
    if (score >= 5) impact = 'Significant';
    else if (score >= 3) impact = 'Moderate';
    
    return `${impact} performance improvement expected. Optimizations include ${
      [
        hasUseMemo && 'memoized calculations',
        hasUseCallback && 'optimized callbacks',
        hasLazyLoading && 'lazy loading',
        optimizedLines < originalLines && 'reduced code complexity'
      ].filter(Boolean).join(', ') || 'code structure improvements'
    }.`;
  }

  private generateRecommendations(code: string, platform?: string): string[] {
    const recommendations: string[] = [];
    
    // Analyze code for common recommendations
    if (!code.includes('testID')) {
      recommendations.push('Add testID props for better testing support');
    }
    
    if (!code.includes('accessibilityRole')) {
      recommendations.push('Add accessibility roles for screen reader support');
    }
    
    if (code.includes('StyleSheet.create') && code.includes('@tamagui')) {
      recommendations.push('Consider using Tamagui styled components instead of StyleSheet for better theme integration');
    }
    
    if (!code.includes('useCallback') && code.includes('onPress')) {
      recommendations.push('Use useCallback for event handlers to prevent unnecessary re-renders');
    }
    
    if (platform === 'web' && !code.includes('hover')) {
      recommendations.push('Consider adding hover states for web platform');
    }
    
    if (!code.includes('loading') && code.includes('async')) {
      recommendations.push('Add loading states for async operations');
    }
    
    return recommendations;
  }

  private generateSetupInstructions(): string {
    return `
1. Install Tamagui in your project:
   \`\`\`bash
   npm install @tamagui/core @tamagui/config
   \`\`\`

2. Create your theme configuration file (tamagui.config.ts):
   Use the generated configuration below.

3. Wrap your app with TamaguiProvider:
   \`\`\`tsx
   import { TamaguiProvider } from '@tamagui/core'
   import config from './tamagui.config'

   export default function App() {
     return (
       <TamaguiProvider config={config}>
         {/* Your app content */}
       </TamaguiProvider>
     )
   }
   \`\`\`

4. Import and use theme in your components:
   \`\`\`tsx
   import { useTheme } from '@tamagui/core'
   
   const theme = useTheme()
   const primaryColor = theme.primary.val
   \`\`\`
`;
  }

  private generateThemeExamples(args: any): string {
    return `// Using theme tokens in components
import { Button, View, Text } from '@tamagui/core'

// Button with theme
<Button theme="active" size="$4">
  Primary Button
</Button>

// View with background color
<View backgroundColor="$background" padding="$4">
  <Text color="$color">Themed content</Text>
</View>

// Custom styled component
const ThemedCard = styled(View, {
  backgroundColor: '$cardBackground',
  borderRadius: '$4',
  padding: '$4',
  shadowColor: '$shadowColor',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
})

// Responsive design with theme
<View
  width="100%"
  maxWidth={600}
  margin="auto"
  padding="$4"
  $sm={{
    padding: '$2',
  }}
  $md={{
    padding: '$6',
  }}
>
  Content
</View>

// Dark/light mode switching
import { useThemeName, useTheme } from '@tamagui/core'

const themeName = useThemeName()
const toggleTheme = () => {
  setTheme(themeName === 'dark' ? 'light' : 'dark')
}`;
  }

  private generateFallbackComponent(args: any): GeneratedComponent {
    const componentName = this.generateComponentName(args.description, 'Component');
    
    return {
      code: `import React from 'react';
import { View, Text } from '@tamagui/core';

interface ${componentName}Props {
  children?: React.ReactNode;
}

export default function ${componentName}({ children }: ${componentName}Props) {
  return (
    <View padding="$4" backgroundColor="$background">
      <Text fontSize="$6" fontWeight="bold">
        ${componentName}
      </Text>
      <Text color="$gray11" marginTop="$2">
        ${args.description}
      </Text>
      {children}
    </View>
  );
}`,
      usage: `<${componentName}>Custom content</${componentName}>`,
      dependencies: ['@tamagui/core'],
      notes: 'Basic component template. Customize as needed.',
    };
  }

  private generateFallbackOptimization(code: string): OptimizationResult {
    return {
      issues: ['Unable to analyze code automatically'],
      optimizedCode: code,
      improvements: ['Manual review recommended'],
      performanceImpact: 'Unable to determine automatically',
      recommendations: [
        'Review for unused imports and variables',
        'Consider memoization for expensive calculations',
        'Add error boundaries for better error handling',
        'Ensure proper accessibility attributes',
      ],
    };
  }

  private generateFallbackThemeConfig(args: any): ThemeConfigResult {
    return {
      config: `// Basic Tamagui theme configuration
import { createTamagui, createTokens } from '@tamagui/core'

const tokens = createTokens({
  color: {
    primary: '${args.primaryColor || '#007AFF'}',
    background: '#FFFFFF',
    text: '#000000',
  },
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
  },
})

export default createTamagui({
  tokens,
  themes: {
    light: {
      background: tokens.color.background,
      color: tokens.color.text,
    },
  },
})`,
      setup: this.generateSetupInstructions(),
      examples: this.generateThemeExamples(args),
      customizationTips: [
        'Add more color variations',
        'Define component variants',
        'Create responsive breakpoints',
        'Add animation configurations',
      ],
    };
  }
}
