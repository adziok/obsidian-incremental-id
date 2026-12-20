import { Notice } from 'obsidian';

const NOTICE_DURATION_MS = 8000;

const showNotice = (title: string, message: string) => {
  const content = createFragment((fragment) => {
    fragment.createEl('b', { text: title });
    fragment.appendText(':');
    fragment.createEl('br');
    fragment.appendText(message);
  });
  new Notice(content, NOTICE_DURATION_MS);
};

export class Logger {
  static update(msg: string) {
    showNotice('Incremental Id Update', msg);
  }

  static error(e: Error) {
    showNotice('Incremental Id Error', e.message);
  }
}
