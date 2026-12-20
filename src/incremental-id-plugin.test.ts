import { App } from 'obsidian';
import { IncrementalIdPlugin } from './incremental-id-plugin';

describe('IncrementalIdPlugin', () => {
  it('removes both Templater helpers from app on unload', () => {
    const app = {
      insertIncrementalId: jest.fn(),
      insertCurrentIncrementalId: jest.fn(),
    } as unknown as App;
    const plugin = new (IncrementalIdPlugin as unknown as new () => IncrementalIdPlugin)();
    plugin.app = app;

    plugin.onunload();

    expect(app.insertIncrementalId).toBeUndefined();
    expect(app.insertCurrentIncrementalId).toBeUndefined();
  });
});
