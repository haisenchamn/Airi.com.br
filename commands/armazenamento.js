const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "storage.json");

// Função para ler o JSON de armazenamento
function readData() {
  try {
    if (!fs.existsSync(dataFile)) return {};
    const raw = fs.readFileSync(dataFile, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

// Função para salvar o JSON de armazenamento
function saveData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), "utf-8");
}

const storage = {
  data: readData(),

  ensureMessage(messageId) {
    if (!this.data[messageId]) {
      this.data[messageId] = { comments: {}, likes: [] };
      saveData(this.data);
    }
  },

  getLikes(messageId) {
    this.ensureMessage(messageId);
    return new Set(this.data[messageId].likes);
  },

  addLike(messageId, userId) {
    this.ensureMessage(messageId);
    if (!this.data[messageId].likes.includes(userId)) {
      this.data[messageId].likes.push(userId);
      saveData(this.data);
      return true;
    }
    return false;
  },

  removeLike(messageId, userId) {
    this.ensureMessage(messageId);
    const index = this.data[messageId].likes.indexOf(userId);
    if (index !== -1) {
      this.data[messageId].likes.splice(index, 1);
      saveData(this.data);
      return true;
    }
    return false;
  },

  getComments(messageId) {
    this.ensureMessage(messageId);
    return this.data[messageId].comments;
  },

  addComment(messageId, userId, comment) {
    this.ensureMessage(messageId);
    if (!this.data[messageId].comments[userId]) {
      this.data[messageId].comments[userId] = [];
    }
    this.data[messageId].comments[userId].push(comment);
    saveData(this.data);
  },

  hasLiked(messageId, userId) {
    this.ensureMessage(messageId);
    return this.data[messageId].likes.includes(userId);
  }
};

module.exports = storage;
