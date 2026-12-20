import { PluginSettingTab, Setting } from 'obsidian';
import { Logger } from '../utils';
import { IncrementalIdPlugin } from '../incremental-id-plugin';
import { IncrementalIdConfiguration } from '../configuration/incremental-id-configuration';
import { isIdDefinitionValid, parseIteration } from './is-id-definition-valid';
import { IdDefinition } from '../types';

export class IncrementalIdPluginSettingTab extends PluginSettingTab {
  constructor(
    private plugin: IncrementalIdPlugin,
    private config: IncrementalIdConfiguration,
  ) {
    super(plugin.app, plugin);
  }

  addAddIdDefinitionSection() {
    let tempIdDefinition: IdDefinition = {
      prefix: '',
      currentIteration: 0,
      name: '',
      separator: '-',
      leadingZeros: {
        enabled: false,
        numberOfZeros: 8,
      },
    };

    const s = new Setting(this.containerEl)
      .addText((cb) => {
        cb.setPlaceholder('Provide name for your ID')
          .setValue(tempIdDefinition.name)
          .onChange(async (newIdName: string) => {
            tempIdDefinition.name = newIdName;
          });
      })
      .addText((cb) => {
        cb.setPlaceholder('Provide prefix for your ID, only uppercase letters allowed')
          .setValue(tempIdDefinition.prefix)
          .onChange(async (newPrefix: string) => {
            tempIdDefinition.prefix = newPrefix;
          });
      })
      .addText((cb) => {
        cb.setPlaceholder('No separator')
          .setValue(tempIdDefinition.separator)
          .onChange(async (separator: string) => {
            tempIdDefinition.separator = separator;
          });
      })
      .addText((cb) => {
        cb.setPlaceholder('Provide current iteration for your ID')
          .setValue(tempIdDefinition.currentIteration.toString())
          .onChange(async (newIdIteration: string) => {
            tempIdDefinition.currentIteration = Number(newIdIteration);
          });
      })
      .addToggle((cb) => {
        cb.setTooltip('Enable leading zeros')
          .setValue(tempIdDefinition.leadingZeros.enabled)
          .onChange(async (enabled: boolean) => {
            tempIdDefinition.leadingZeros.enabled = enabled;
          });
      })
      .addText((cb) => {
        cb.setPlaceholder('Provide number of zeros between 0-64 for your ID')
          .setValue(tempIdDefinition.leadingZeros.numberOfZeros.toString())
          .onChange(async (separator: string) => {
            tempIdDefinition.leadingZeros.numberOfZeros = Number(separator);
          });
      })
      .addButton((cb) => {
        cb.setButtonText('Add new ID definition')
          .setCta()
          .onClick(async () => {
            if (!isIdDefinitionValid(tempIdDefinition, this.config.configuration.idDefinitions)) {
              return;
            }
            this.config.configuration.idDefinitions.push(tempIdDefinition);
            this.plugin.commandHandler.add(null, tempIdDefinition);
            tempIdDefinition = {
              prefix: '',
              currentIteration: 0,
              name: '',
              separator: '-',
              leadingZeros: {
                enabled: false,
                numberOfZeros: 8,
              },
            };

            await this.config.save();
            // Force refresh
            this.display();
          });
      });
    s.infoEl.remove();
    s.settingEl.addClass('incremental-id-definition');
  }

  addIdDefinitionSettingsSection(): void {
    new Setting(this.containerEl).setName('Provide your IDs').setHeading();

    new Setting(this.containerEl).setDesc(
      'Particular IDs allow you to have a few separated IDs for different types of notes.',
    );
    new Setting(this.containerEl).setDesc(
      'Options: Name, prefix, separator, current iteration, enable leading zeros, number of leading zeros',
    );
    new Setting(this.containerEl).setDesc(
      'Leading zeros generate zeros before current iteration, for example: CD-00000001, CD-00000002, CD-00000003',
    );
    new Setting(this.containerEl).setDesc(
      'You can change the separator and the current iteration of an existing ID. Leave the separator empty for IDs like CD1.',
    );
    new Setting(this.containerEl).setDesc(
      'The current iteration is the last number used, so the next ID gets the following number. Lowering it can create IDs that already exist.',
    );

    this.config.configuration.idDefinitions.forEach((idDefinition, index) => {
      const s = new Setting(this.containerEl)
        .addText((cb) => {
          cb.setPlaceholder('Provide name for your ID')
            .setValue(idDefinition.name)
            .onChange(async (newIdName: string) => {
              if (newIdName && this.config.configuration.idDefinitions.find(({ name }) => name === newIdName)) {
                Logger.error(new Error('You need provide unique name'));
                return;
              }
              const updated: IdDefinition = {
                ...this.config.configuration.idDefinitions[index],
                name: newIdName,
              };
              this.plugin.commandHandler.add(this.config.configuration.idDefinitions[index], updated);
              this.config.configuration.idDefinitions[index] = updated;
              await this.config.save();
            });
        })
        .addText((cb) => cb.setDisabled(true).setValue(idDefinition.prefix))
        .addText((cb) => {
          cb.setPlaceholder('No separator')
            .setValue(idDefinition.separator)
            .onChange(async (separator: string) => {
              await this.updateDefinition(index, { separator });
            });
        })
        .addText((cb) => {
          cb.setPlaceholder('Current iteration')
            .setValue(idDefinition.currentIteration.toString())
            .onChange(async (value: string) => {
              if (!value.trim()) {
                return;
              }
              const currentIteration = parseIteration(value);
              if (currentIteration === undefined) {
                Logger.error(new Error('You need provide positive integer or 0'));
                return;
              }
              await this.updateDefinition(index, { currentIteration });
            });
        })
        .addText((cb) => cb.setDisabled(true).setValue(idDefinition.leadingZeros.numberOfZeros.toString()))
        .addToggle((cb) => cb.setDisabled(true).setValue(idDefinition.leadingZeros.enabled))
        .addButton((cb) => {
          cb.setButtonText('Delete')
            .setCta()
            .onClick(async () => {
              const [removed] = this.config.configuration.idDefinitions.splice(index, 1);
              await this.config.save();
              this.plugin.commandHandler.remove(removed);

              this.display();
            });
        });
      s.infoEl.remove();
      s.settingEl.addClass('incremental-id-definition');
    });
  }

  private async updateDefinition(index: number, changes: Partial<IdDefinition>): Promise<void> {
    const current = this.config.configuration.idDefinitions[index];
    if (!current) {
      return;
    }
    this.config.configuration.idDefinitions[index] = { ...current, ...changes };
    await this.config.save();
  }

  display() {
    this.containerEl.empty();
    this.addIdDefinitionSettingsSection();
    this.addAddIdDefinitionSection();
  }
}
