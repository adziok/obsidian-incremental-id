import { Command } from 'obsidian';
import { CommandHandler } from './command-handler';
import { IncrementalIdPlugin } from './incremental-id-plugin';
import { IdDefinition } from './types';

const PLUGIN_ID = 'incremental-id';

const idDefinition = (prefix: string): IdDefinition => ({
  name: `${prefix} name`,
  prefix,
  separator: '-',
  currentIteration: 0,
  leadingZeros: { enabled: false, numberOfZeros: 8 },
});

describe('CommandHandler', () => {
  // Mirrors Obsidian: commands are stored under `<plugin id>:<command id>`.
  let registered: Set<string>;
  let handler: CommandHandler;

  beforeEach(() => {
    registered = new Set();
    const plugin = {
      manifest: { id: PLUGIN_ID },
      configuration: { configuration: { idDefinitions: [] } },
      addCommand: (command: Command) => {
        registered.add(`${PLUGIN_ID}:${command.id}`);
        return command;
      },
    } as unknown as IncrementalIdPlugin;

    (globalThis as unknown as { app: unknown }).app = {
      commands: { removeCommand: (id: string) => registered.delete(id) },
    };

    handler = new CommandHandler(plugin);
  });

  it('removes the command it registered', () => {
    handler.add(null, idDefinition('DN'));
    expect(registered).toEqual(new Set([`${PLUGIN_ID}:DN`]));

    handler.remove(idDefinition('DN'));
    expect(registered.size).toBe(0);
  });

  it('only removes the given definition', () => {
    handler.add(null, idDefinition('DN'));
    handler.add(null, idDefinition('TASK'));

    handler.remove(idDefinition('DN'));
    expect(registered).toEqual(new Set([`${PLUGIN_ID}:TASK`]));
  });
});
