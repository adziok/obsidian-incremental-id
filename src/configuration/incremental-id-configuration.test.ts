import { IncrementalIdConfiguration } from './incremental-id-configuration';
import { IncrementalIdPlugin } from '../incremental-id-plugin';
import { IdDefinition, IncrementalIdPluginConfiguration } from '../types';

const definition = (prefix: string, currentIteration: number): IdDefinition => ({
  name: `${prefix} name`,
  prefix,
  separator: '-',
  currentIteration,
  leadingZeros: { enabled: false, numberOfZeros: 8 },
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const createDisk = (initial: IdDefinition[] | null) => {
  let data: IncrementalIdPluginConfiguration | null =
    initial === null ? null : { appliedMigrations: [], idDefinitions: structuredClone(initial) };
  const saveData = jest.fn(async (next: IncrementalIdPluginConfiguration) => {
    await tick();
    data = structuredClone(next);
  });
  const plugin = {
    loadData: async () => {
      await tick();
      return data === null ? null : structuredClone(data);
    },
    saveData,
  } as unknown as IncrementalIdPlugin;

  return {
    plugin,
    saveData,
    counterOnDisk: () => data?.idDefinitions[0]?.currentIteration,
    setCounterOnDisk: (value: number) => {
      const first = data?.idDefinitions[0];
      if (!first) {
        throw new Error('no definition on disk');
      }
      first.currentIteration = value;
    },
  };
};

describe('IncrementalIdConfiguration', () => {
  it('uses a counter changed on disk, for example by sync, before incrementing', async () => {
    const disk = createDisk([definition('DN', 143)]);
    const configuration = await IncrementalIdConfiguration.create(disk.plugin);

    disk.setCounterOnDisk(144);

    expect((await configuration.getIncrementId('DN'))?.currentIteration).toBe(145);
    expect(disk.counterOnDisk()).toBe(145);
  });

  it('reads the current counter from disk', async () => {
    const disk = createDisk([definition('DN', 1)]);
    const configuration = await IncrementalIdConfiguration.create(disk.plugin);

    disk.setCounterOnDisk(7);

    expect((await configuration.getCurrentId('DN'))?.currentIteration).toBe(7);
  });

  it('gives concurrent increments distinct numbers', async () => {
    const disk = createDisk([definition('DN', 0)]);
    const configuration = await IncrementalIdConfiguration.create(disk.plugin);

    const results = await Promise.all([1, 2, 3, 4, 5].map(() => configuration.getIncrementId('DN')));

    expect(results.map((result) => result?.currentIteration)).toEqual([1, 2, 3, 4, 5]);
    expect(disk.counterOnDisk()).toBe(5);
  });

  it('returns undefined for an unknown prefix without saving', async () => {
    const disk = createDisk([definition('DN', 3)]);
    const configuration = await IncrementalIdConfiguration.create(disk.plugin);

    expect(await configuration.getIncrementId('NOPE')).toBeUndefined();
    expect(disk.saveData).not.toHaveBeenCalled();
  });

  it('keeps working after a failed save', async () => {
    const disk = createDisk([definition('DN', 0)]);
    const configuration = await IncrementalIdConfiguration.create(disk.plugin);
    disk.saveData.mockRejectedValueOnce(new Error('disk full'));

    await expect(configuration.getIncrementId('DN')).rejects.toThrow('disk full');
    expect((await configuration.getIncrementId('DN'))?.currentIteration).toBe(1);
    expect(disk.counterOnDisk()).toBe(1);
  });

  it('does not share default definitions between instances', async () => {
    const first = await IncrementalIdConfiguration.create(createDisk(null).plugin);
    const second = await IncrementalIdConfiguration.create(createDisk(null).plugin);

    expect((await first.getIncrementId('GUID'))?.currentIteration).toBe(1);
    expect((await second.getCurrentId('GUID'))?.currentIteration).toBe(0);
  });
});
