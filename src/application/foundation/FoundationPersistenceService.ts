import type { FoundationSnapshot } from './FoundationSnapshot';

export interface FoundationSnapshotRepository {
  save(snapshot: FoundationSnapshot): Promise<void>;
  load(): Promise<FoundationSnapshot | null>;
}

export class FoundationPersistenceService {
  constructor(private readonly repository: FoundationSnapshotRepository) {}

  save(snapshot: FoundationSnapshot): Promise<void> {
    return this.repository.save(snapshot);
  }

  load(): Promise<FoundationSnapshot | null> {
    return this.repository.load();
  }
}
