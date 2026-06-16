import { describe, it, expect } from 'vitest';
import { logger, withRequestId } from '@/lib/logger';

describe('lib/logger', () => {
  it('should expose a pino logger with required base fields', () => {
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(logger.level).toBeTypeOf('string');
  });

  it('should create a child logger bound to a requestId', () => {
    const child = withRequestId('req-123');
    expect(child).toBeDefined();
    expect(typeof child.info).toBe('function');
  });
});
