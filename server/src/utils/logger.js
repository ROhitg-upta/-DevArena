const isTest = () => process.env.NODE_ENV === 'test';

const emit = (stream, level, event, meta = {}) => {
  if (isTest() && level !== 'error') return;
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...meta,
  };
  stream.write(`${JSON.stringify(payload)}\n`);
};

export const logger = {
  info: (event, meta) => emit(process.stdout, 'info', event, meta),
  warn: (event, meta) => emit(process.stderr, 'warn', event, meta),
  error: (event, meta) => emit(process.stderr, 'error', event, meta),
};
