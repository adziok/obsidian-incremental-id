import { IncrementalIdPlugin } from './incremental-id-plugin';

type GlobalApp = { insertIncrementalId?: unknown; insertCurrentIncrementalId?: unknown };

describe('IncrementalIdPlugin', () => {
  it('removes both Templater helpers from app on unload', () => {
    const app: GlobalApp = {
      insertIncrementalId: jest.fn(),
      insertCurrentIncrementalId: jest.fn(),
    };
    (globalThis as unknown as { app: GlobalApp }).app = app;

    new (IncrementalIdPlugin as unknown as new () => IncrementalIdPlugin)().onunload();

    expect(app.insertIncrementalId).toBeUndefined();
    expect(app.insertCurrentIncrementalId).toBeUndefined();
  });
});
