// src/main.ts
import { Plugin, TFile } from "obsidian";
import { registerQuizProcessor } from "./processors/quizProcessor";
import { QuizStateStorage } from "./services/quizStateStorage";

export default class QuizCreatorPlugin extends Plugin {

  async onload() {
    const stateStorage = new QuizStateStorage({
      load: (key): unknown => this.app.loadLocalStorage(key) as unknown,
      save: (key, data): void => this.app.saveLocalStorage(key, data),
    });

    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (file instanceof TFile) {
          stateStorage.renameNoteState(oldPath, file.path);
        }
      })
    );

    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (file instanceof TFile) {
          stateStorage.deleteNoteState(file.path);
        }
      })
    );

    registerQuizProcessor(this, stateStorage);
  }
}