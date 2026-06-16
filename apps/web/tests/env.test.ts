import { describe, it, expect, beforeEach } from 'vitest';

describe('lib/env', () => {
  beforeEach(() => {
    // process.env values are stringly typed; cast is required because some types
    // declare NODE_ENV as readonly literal in NodeJS.ProcessEnv.
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
  });

  it('should parse defaults in test environment', async () => {
    const { env } = await import('@/lib/env');
    expect(env.NODE_ENV).toBe('test');
    expect(env.LOG_LEVEL).toBeTypeOf('string');
    expect(env.OTEL_SERVICE_NAME).toBeTypeOf('string');
  });
});
