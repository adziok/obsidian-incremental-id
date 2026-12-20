export interface IdDefinition {
  name: string;
  currentIteration: number;
  prefix: string;
  separator: string;
  leadingZeros: {
    enabled: boolean;
    numberOfZeros: number;
  };
}

export interface IncrementalIdPluginConfiguration {
  appliedMigrations: string[];
  idDefinitions: IdDefinition[];
}

declare module 'obsidian' {
  interface App {
    commands: {
      removeCommand(id: string): void;
    };
    insertIncrementalId?: (prefix: string) => Promise<string | undefined>;
    insertCurrentIncrementalId?: (prefix: string) => Promise<string | undefined>;
  }
}
