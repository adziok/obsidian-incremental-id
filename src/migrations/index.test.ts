import { migrations } from './index';

describe('migrations', () => {
  it('keeps the names already recorded in users’ appliedMigrations', () => {
    expect(migrations.map((Migration) => new Migration().name)).toEqual([
      'SupportLeadingZerosAndCustomSeparatorInLegacyConfigurationMigration',
    ]);
  });

  it('gives every migration a unique name', () => {
    const names = migrations.map((Migration) => new Migration().name);
    expect(new Set(names).size).toBe(names.length);
  });
});
