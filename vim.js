// 輕量級 Vim 編輯器控制器（支援 Normal / Insert 模式與 h j k l 移動）

class VimController {
  constructor(textarea, onStateChange, onTextChange) {
    this.textarea = textarea;
    this.onStateChange = onStateChange;
    this.onTextChange = onTextChange;

    this.enabled = false;
    this.mode = "NORMAL"; // "NORMAL" | "INSERT"
    this.pendingKey = ""; // 用於偵測雙鍵指令，例如 dd
    this.undoStack = [];
    this._blockNextBeforeInput = false;

    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleBeforeInput = this._handleBeforeInput.bind(this);
    this._handleCursorUpdate = this._handleCursorUpdate.bind(this);

    this.textarea.addEventListener("keydown", this._handleKeyDown);
    this.textarea.addEventListener("beforeinput", this._handleBeforeInput);
    this.textarea.addEventListener("keyup", () => {
      this._blockNextBeforeInput = false;
      this._handleCursorUpdate();
    });
    this.textarea.addEventListener("click", this._handleCursorUpdate);
  }

  _enterInsertMode() {
    this._pushUndo();
    this.mode = "INSERT";
    this._blockNextBeforeInput = true;
    setTimeout(() => {
      this._blockNextBeforeInput = false;
    }, 50);
  }

  _handleBeforeInput(e) {
    if (this.enabled && (this.mode === "NORMAL" || this._blockNextBeforeInput)) {
      e.preventDefault();
      this._blockNextBeforeInput = false;
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.pendingKey = "";
    if (enabled) {
      this.mode = "NORMAL";
      this._clampCursorInNormalMode();
    } else {
      this.mode = "INSERT";
    }
    this._notify();
  }

  resetHistory(initialValue = "") {
    this.undoStack = [initialValue];
    this.pendingKey = "";
    if (this.enabled) {
      this.mode = "NORMAL";
    }
    this._notify();
  }

  _pushUndo() {
    const val = this.textarea.value;
    if (this.undoStack[this.undoStack.length - 1] !== val) {
      this.undoStack.push(val);
      if (this.undoStack.length > 50) {
        this.undoStack.shift();
      }
    }
  }

  _notify() {
    if (this.enabled && this.mode === "NORMAL") {
      this.textarea.classList.add("vim-normal");
    } else {
      this.textarea.classList.remove("vim-normal");
    }

    const pos = this._getLineCol();
    this.onStateChange({
      enabled: this.enabled,
      mode: this.mode,
      line: pos.line,
      col: pos.col
    });
  }

  _handleCursorUpdate() {
    this._notify();
  }

  _getLineCol() {
    const pos = this.textarea.selectionStart || 0;
    const before = this.textarea.value.slice(0, pos);
    const lines = before.split("\n");
    return {
      line: lines.length,
      col: lines[lines.length - 1].length + 1
    };
  }

  _setCursor(pos) {
    const clamped = Math.max(0, Math.min(pos, this.textarea.value.length));
    this.textarea.setSelectionRange(clamped, clamped);
    this._notify();
  }

  _clampCursorInNormalMode() {
    const val = this.textarea.value;
    if (val.length === 0) return;
    let pos = this.textarea.selectionStart || 0;
    if (pos >= val.length) {
      pos = val.length - 1;
    }
    if (val[pos] === "\n" && pos > 0 && val[pos - 1] !== "\n") {
      pos -= 1;
    }
    this._setCursor(pos);
  }

  _getLineBounds(pos) {
    const val = this.textarea.value;
    const start = val.lastIndexOf("\n", pos - 1) + 1;
    let end = val.indexOf("\n", pos);
    if (end === -1) end = val.length;
    return { start, end };
  }

  _moveVertical(delta) {
    const val = this.textarea.value;
    const pos = this.textarea.selectionStart || 0;
    const { start, end } = this._getLineBounds(pos);
    const col = pos - start;

    if (delta < 0) {
      if (start === 0) return;
      const prevEnd = start - 1;
      const prevStart = val.lastIndexOf("\n", prevEnd - 1) + 1;
      const target = Math.min(prevStart + col, prevEnd);
      this._setCursor(target);
    } else {
      if (end >= val.length) return;
      const nextStart = end + 1;
      let nextEnd = val.indexOf("\n", nextStart);
      if (nextEnd === -1) nextEnd = val.length;
      const target = Math.min(nextStart + col, nextEnd);
      this._setCursor(target);
    }
  }

  _moveNextWord() {
    const val = this.textarea.value;
    let pos = this.textarea.selectionStart || 0;
    const isWordChar = (ch) => /[a-zA-Z0-9_\\]/.test(ch);

    if (pos >= val.length) return;
    if (isWordChar(val[pos])) {
      while (pos < val.length && isWordChar(val[pos])) pos++;
    } else if (!/\s/.test(val[pos])) {
      while (pos < val.length && !isWordChar(val[pos]) && !/\s/.test(val[pos])) pos++;
    }
    while (pos < val.length && /\s/.test(val[pos])) pos++;
    this._setCursor(pos);
  }

  _movePrevWord() {
    const val = this.textarea.value;
    let pos = this.textarea.selectionStart || 0;
    const isWordChar = (ch) => /[a-zA-Z0-9_\\]/.test(ch);

    if (pos <= 0) return;
    pos--;
    while (pos > 0 && /\s/.test(val[pos])) pos--;
    if (isWordChar(val[pos])) {
      while (pos > 0 && isWordChar(val[pos - 1])) pos--;
    } else {
      while (pos > 0 && !isWordChar(val[pos - 1]) && !/\s/.test(val[pos - 1])) pos--;
    }
    this._setCursor(pos);
  }

  _handleKeyDown(e) {
    if (!this.enabled) return;

    // 允許瀏覽器快捷鍵（例如 Ctrl+C, Ctrl+V, Ctrl+R）
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if (e.ctrlKey && e.key === "[") {
        e.preventDefault();
        this.mode = "NORMAL";
        this._clampCursorInNormalMode();
      }
      return;
    }

    // INSERT 模式：Esc 回到 NORMAL
    if (this.mode === "INSERT") {
      if (e.key === "Escape") {
        e.preventDefault();
        this.mode = "NORMAL";
        const pos = this.textarea.selectionStart || 0;
        if (pos > 0) this._setCursor(pos - 1);
        this._clampCursorInNormalMode();
      }
      return;
    }

    // NORMAL 模式：攔截按鍵並執行 Vim 指令
    const allowedSystemKeys = ["Tab", "Shift", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (allowedSystemKeys.includes(e.key)) return;

    e.preventDefault();

    const val = this.textarea.value;
    const pos = this.textarea.selectionStart || 0;

    // 處理雙鍵指令 dd
    if (this.pendingKey === "d") {
      this.pendingKey = "";
      if (e.key === "d") {
        this._pushUndo();
        const { start, end } = this._getLineBounds(pos);
        const cutEnd = end < val.length ? end + 1 : end;
        const cutStart = end === val.length && start > 0 ? start - 1 : start;
        this.textarea.value = val.slice(0, cutStart) + val.slice(cutEnd);
        this._setCursor(cutStart);
        this.onTextChange();
      }
      return;
    }

    switch (e.key) {
      // 基本移動
      case "h":
        this._setCursor(pos - 1);
        break;
      case "l":
        this._setCursor(pos + 1);
        break;
      case "k":
        this._moveVertical(-1);
        break;
      case "j":
        this._moveVertical(1);
        break;

      // 單詞與行內移動
      case "w":
        this._moveNextWord();
        break;
      case "b":
        this._movePrevWord();
        break;
      case "0": {
        const { start } = this._getLineBounds(pos);
        this._setCursor(start);
        break;
      }
      case "^": {
        const { start, end } = this._getLineBounds(pos);
        let p = start;
        while (p < end && /\s/.test(val[p])) p++;
        this._setCursor(p);
        break;
      }
      case "$": {
        const { end } = this._getLineBounds(pos);
        this._setCursor(Math.max(0, end - 1));
        break;
      }

      // 進入 INSERT 模式
      case "i":
        this._enterInsertMode();
        this._notify();
        break;
      case "a":
        this._enterInsertMode();
        this._setCursor(Math.min(val.length, pos + 1));
        break;
      case "I": {
        const { start } = this._getLineBounds(pos);
        this._enterInsertMode();
        this._setCursor(start);
        break;
      }
      case "A": {
        const { end } = this._getLineBounds(pos);
        this._enterInsertMode();
        this._setCursor(end);
        break;
      }
      case "o": {
        const { end } = this._getLineBounds(pos);
        this._enterInsertMode();
        this.textarea.value = val.slice(0, end) + "\n" + val.slice(end);
        this._setCursor(end + 1);
        this.onTextChange();
        break;
      }
      case "O": {
        const { start } = this._getLineBounds(pos);
        this._enterInsertMode();
        this.textarea.value = val.slice(0, start) + "\n" + val.slice(start);
        this._setCursor(start);
        this.onTextChange();
        break;
      }

      // 刪除與復原
      case "x":
        if (pos < val.length) {
          this._pushUndo();
          this.textarea.value = val.slice(0, pos) + val.slice(pos + 1);
          this._clampCursorInNormalMode();
          this.onTextChange();
        }
        break;
      case "d":
        this.pendingKey = "d";
        break;
      case "u":
        if (this.undoStack.length > 0) {
          const prev = this.undoStack.pop();
          this.textarea.value = prev;
          this._clampCursorInNormalMode();
          this.onTextChange();
        }
        break;

      default:
        break;
    }
  }
}

window.VimController = VimController;
