import { Logger } from '../utils';
import { IncrementalIdPlugin } from '../incremental-id-plugin';
import { IdDefinition, IncrementalIdPluginConfiguration } from '../types';

const createDefaultConfiguration = (): IncrementalIdPluginConfiguration => ({
  appliedMigrations: [],
  idDefinitions: [
    {
      name: 'Global ID',
      currentIteration: 0,
      prefix: 'GUID',
      separator: '-',
      leadingZeros: {
        enabled: false,
        numberOfZeros: 8,
      },
    },
  ],
});

export class IncrementalIdConfiguration {
  configuration!: IncrementalIdPluginConfiguration;
  protected constructor(private readonly plugin: IncrementalIdPlugin) {}

  static async create(plugin: IncrementalIdPlugin) {
    const instance = new IncrementalIdConfiguration(plugin);
    await instance.load();

    return instance;
  }

  private pending: Promise<unknown> = Promise.resolve();

  getIncrementId(aPrefix: IdDefinition['prefix']): Promise<IdDefinition | undefined> {
    return this.runExclusively(async () => {
      await this.load();
      const definition = this.findDefinition(aPrefix);
      if (!definition) {
        return undefined;
      }

      definition.currentIteration++;
      await this.save();
      return definition;
    });
  }

  getCurrentId(aPrefix: IdDefinition['prefix']): Promise<IdDefinition | undefined> {
    return this.runExclusively(async () => {
      await this.load();
      return this.findDefinition(aPrefix);
    });
  }

  reload(): Promise<void> {
    return this.runExclusively(() => this.load());
  }

  private findDefinition(aPrefix: IdDefinition['prefix']): IdDefinition | undefined {
    const definition = this.configuration.idDefinitions.find(({ prefix }) => prefix === aPrefix);
    if (!definition) {
      Logger.error(new Error('Invalid ID prefix'));
    }
    return definition;
  }

  private runExclusively<T>(task: () => Promise<T>): Promise<T> {
    const result = this.pending.then(task);
    this.pending = result.catch(() => undefined);
    return result;
  }

  private async load(): Promise<void> {
    this.configuration = Object.assign(createDefaultConfiguration(), await this._load());
  }

  async save() {
    await this._save(this.configuration);
  }

  private async _save(data: IncrementalIdPluginConfiguration) {
    await this.plugin.saveData(data);
  }

  private async _load(): Promise<Partial<IncrementalIdPluginConfiguration> | null> {
    return (await this.plugin.loadData()) as Partial<IncrementalIdPluginConfiguration> | null;
  }
}
