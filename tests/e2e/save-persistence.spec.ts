import { expect, test } from '@playwright/test';

test('Plano 1 migrates legacy slots, protects foundation, and supports backup/restore/import/export', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const databaseName = 'plan1-e2e-' + crypto.randomUUID();
    const keys = [
      'aposentadoria-armada:save:slot-1',
      'aposentadoria-armada:save:slot-1:backup',
      'aposentadoria-armada:save:slot-5',
      'aposentadoria-armada:save:slot-6',
      'aposentadoria-armada:save:slot-7'
    ];
    const makeLegacy = (money: number) => ({
      version: 2,
      updatedAt: '2026-12-15T20:30:00.000Z',
      player: { x: 10, y: 20, facing: 'down', health: 100, stamina: 100 },
      world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
      farm: { tilled: [], watered: [], crops: {} },
      selectedTool: 'hand',
      inventory: { turnip_seed: 8 },
      money,
      vehicle: { x: 1152, y: 352, fuel: 100, upgrades: [] },
      skills: {},
      house: { stage: 1, unlockedRooms: ['main'], storage: {} },
      animals: [],
      creatures: [],
      spirits: []
    });
    const rawValues = [
      JSON.stringify(makeLegacy(250)),
      JSON.stringify(makeLegacy(200)),
      JSON.stringify(makeLegacy(500)),
      '{invalid-json',
      JSON.stringify({ ...makeLegacy(700), version: 7 })
    ];
    keys.forEach((key, index) => localStorage.setItem(key, rawValues[index]!));

    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('foundation');
      request.onsuccess = () => {
        const database = request.result;
        const transaction = database.transaction('foundation', 'readwrite');
        transaction.objectStore('foundation').put({
          version: 1,
          player: { x: 77, y: 88 },
          selectedTool: 2,
          updatedAt: '2026-12-16T00:00:00.000Z'
        }, 'current');
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onerror = () => reject(transaction.error);
      };
      request.onerror = () => reject(request.error);
    });

    const { IndexedDbSaveRepository } = await import('/src/infrastructure/persistence/IndexedDbSaveRepository.ts');
    const { SaveService } = await import('/src/application/save/SaveService.ts');
    const service = new SaveService(new IndexedDbSaveRepository(databaseName), {
      gameVersion: '0.1.0',
      now: () => '2026-12-16T00:00:00.000Z',
      createSaveId: () => 'e2e-generated-save'
    });
    const report = await service.initialize();
    const slotOne = await service.load(1);
    const slotFive = await service.load(5);
    const manualBackup = await service.createManualBackup(1);
    await service.update(1, current => ({ ...current!, money: current!.money + 50 }));
    const backupCountBeforeRestore = (await service.listBackups(1)).length;
    await service.restoreBackup(1, manualBackup.backupId);
    const restored = await service.load(1);
    const exported = await service.exportSlot(1);
    await service.importSlot(2, exported);
    const imported = await service.load(2);
    const migratedBackupMoney = (await service.listBackups(1))
      .find(item => item.reason === 'legacy-migration')?.envelope.state.money;

    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(databaseName, 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const foundationTransaction = database.transaction('foundation', 'readonly');
    const foundation = await new Promise<unknown>((resolve, reject) => {
      const request = foundationTransaction.objectStore('foundation').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();

    const legacyValuesPreserved = keys.every((key, index) => localStorage.getItem(key) === rawValues[index]);
    keys.forEach(key => localStorage.removeItem(key));

    await new Promise<void>(resolve => {
      const request = indexedDB.deleteDatabase(databaseName);
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
      request.onblocked = () => resolve();
    });

    return {
      report: {
        scanned: report.scanned,
        migrated: report.migrated,
        invalid: report.invalid,
        futureVersion: report.futureVersion,
        conflicts: report.conflicts,
        failed: report.failed
      },
      slotOneMoney: slotOne?.state.money,
      slotFiveMoney: slotFive?.state.money,
      migratedBackupMoney,
      backupCountBeforeRestore,
      restoredMoney: restored?.state.money,
      importedMoney: imported?.state.money,
      legacyValuesPreserved,
      foundation
    };
  });

  expect(result.report).toEqual({
    scanned: 5, migrated: 3, invalid: 1, futureVersion: 1, conflicts: 0, failed: 0
  });
  expect(result.slotOneMoney).toBe(250);
  expect(result.slotFiveMoney).toBe(500);
  expect(result.migratedBackupMoney).toBe(200);
  expect(result.backupCountBeforeRestore).toBeGreaterThanOrEqual(3);
  expect(result.restoredMoney).toBe(250);
  expect(result.importedMoney).toBe(250);
  expect(result.legacyValuesPreserved).toBe(true);
  expect(result.foundation).toEqual({
    version: 1,
    player: { x: 77, y: 88 },
    selectedTool: 2,
    updatedAt: '2026-12-16T00:00:00.000Z'
  });
});
