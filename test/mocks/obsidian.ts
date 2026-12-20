import { Workspace, Vault, MetadataCache, FileManager, UserEvent, Notice as ONotice } from 'obsidian';

export class Notice implements ONotice {
  containerEl: HTMLElement = {
    innerHTML: '',
  } as HTMLElement;
  messageEl: HTMLElement = {
    innerHTML: '',
  } as HTMLElement;
  noticeEl: HTMLElement = {
    innerHTML: '',
  } as HTMLElement;

  hide(): void {
    return;
  }

  setMessage(): this {
    return this;
  }
}

export class App {
  /** @public */
  declare workspace: Workspace;

  /** @public */
  declare vault: Vault;
  /** @public */
  declare metadataCache: MetadataCache;

  /** @public */
  declare fileManager: FileManager;

  /**
   * The last known user interaction event, to help commands find out what modifier keys are pressed.
   * @public
   */
  declare lastEvent: UserEvent | null;
}

export class Plugin {}

export class PluginSettingTab {}
