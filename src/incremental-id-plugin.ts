import { Plugin } from 'obsidian';
import { CommandHandler } from './command-handler';
import { IncrementalIdPluginSettingTab } from './settings/incremental-id-plugin-setting-tab';
import { IncrementalIdConfiguration } from './configuration/incremental-id-configuration';
import { runMigrations } from './utils/run-migrations';
import { generateIncrementalId } from './generate-incremental-id';

export class IncrementalIdPlugin extends Plugin {
  configuration: IncrementalIdConfiguration;
  commandHandler: CommandHandler;

  async onload() {
    await this.loadConfiguration();
    await runMigrations(this.configuration);

    this.addSettingTab(new IncrementalIdPluginSettingTab(this, this.configuration));

    this.app.insertIncrementalId = async (prefix: string) => {
      const idDef = await this.configuration.getIncrementId(prefix);
      if (idDef) {
        return generateIncrementalId(idDef);
      }
    };
    this.app.insertCurrentIncrementalId = async (prefix: string) => {
      const idDef = await this.configuration.getCurrentId(prefix);
      if (idDef) {
        return generateIncrementalId(idDef);
      }
    };
  }

  onunload() {
    this.app.insertIncrementalId = undefined;
    this.app.insertCurrentIncrementalId = undefined;
  }

  async onExternalSettingsChange() {
    const previous = this.configuration.configuration.idDefinitions;
    await this.configuration.reload();
    this.commandHandler.replaceAll(previous, this.configuration.configuration.idDefinitions);
  }

  private async loadConfiguration() {
    this.configuration = await IncrementalIdConfiguration.create(this);
    this.commandHandler = new CommandHandler(this);
    this.commandHandler.register();
  }
}
