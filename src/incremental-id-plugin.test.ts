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

  it('reloads settings and swaps commands when data.json changes externally', async () => {
    const before = [{ prefix: 'DN' }];
    const after = [{ prefix: 'BUG' }];
    const configuration = {
      configuration: { idDefinitions: before },
      reload: jest.fn(async () => {
        configuration.configuration.idDefinitions = after;
      }),
    };
    const commandHandler = { replaceAll: jest.fn() };
    const plugin = new (IncrementalIdPlugin as unknown as new () => IncrementalIdPlugin)();
    Object.assign(plugin, { configuration, commandHandler });

    await plugin.onExternalSettingsChange();

    expect(configuration.reload).toHaveBeenCalledTimes(1);
    expect(commandHandler.replaceAll).toHaveBeenCalledWith(before, after);
  });
});
