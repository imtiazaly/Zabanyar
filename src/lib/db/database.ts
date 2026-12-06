import Dexie, { type Table } from "dexie";
import type { Vocabulary } from "../../features/vocabulary/types/vocabulary";

class ZabanyarDatabase extends Dexie {
  vocabulary!: Table<Vocabulary, number>;

  constructor() {
    super("ZabanyarDatabase");

    this.version(1).stores({
      vocabulary: "++id, &wordKey, savedAt",
    });
  }
}

export const db = new ZabanyarDatabase();
