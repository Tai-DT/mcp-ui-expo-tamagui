export function setupErrorHandling() {
  // Global error handler for unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });

  // Global error handler for uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('Received SIGINT. Graceful shutdown...');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('Received SIGTERM. Graceful shutdown...');
    process.exit(0);
  });
}

export class MCPError extends Error {
  constructor(
    message: string,
    public code: string = 'MCP_ERROR',
    public details?: any
  ) {
    super(message);
    this.name = 'MCPError';
  }
}

export function handleToolError(error: unknown, toolName: string): MCPError {
  if (error instanceof MCPError) {
    return error;
  }

  if (error instanceof Error) {
    return new MCPError(
      `Tool '${toolName}' failed: ${error.message}`,
      'TOOL_ERROR',
      { originalError: error.message, stack: error.stack }
    );
  }

  return new MCPError(
    `Tool '${toolName}' failed with unknown error`,
    'UNKNOWN_ERROR',
    { error }
  );
}

export function validateComponentArgs(args: any, requiredFields: string[]): void {
  for (const field of requiredFields) {
    if (!args[field]) {
      throw new MCPError(
        `Missing required field: ${field}`,
        'VALIDATION_ERROR',
        { field, args }
      );
    }
  }
}

export function sanitizeInput(input: string): string {
  // Remove potentially dangerous characters
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

export function formatCodeForDisplay(code: string): string {
  // Format code for better display in responses
  return code
    .replace(/^\s*\n/, '') // Remove leading empty lines
    .replace(/\n\s*$/, '') // Remove trailing empty lines
    .replace(/\t/g, '  '); // Convert tabs to spaces
}
