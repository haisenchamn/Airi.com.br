const fs = require("fs");
const path = require("path");
const { EmbedBuilder } = require("discord.js");

const dataPath = path.join(__dirname, "../data/dailyData.json");

function loadData() {
  if (!fs.existsSync(dataPath)) return {};
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

module.exports = {
  name: "daily",
  description: "Pega moedas diárias",
  async execute(message) {
    const data = loadData();
    const userId = message.author.id

    if (!data[userId]) data[userId] = { balance: 0, lastDaily: null };

    const now = Date.now();
    const cooldown = 24 * 60 * 60 * 1000; // 24 horas

    if (data[userId].lastDaily && now - data[userId].lastDaily < cooldown) {
      const remaining = cooldown - (now - data[userId].lastDaily);
      const hours = Math.floor(remaining / 1000 / 60 / 60);
      const minutes = Math.floor((remaining / 1000 / 60) % 60);
      return message.reply(`⏳ Você já pegou seu daily! Tente novamente em ${hours}h ${minutes}m.`);
    }

    const amount = Math.floor(Math.random() * 500) + 100; // 100 a 600 Moon Coins
    data[userId].balance += amount;
    data[userId].lastDaily = now;
    saveData(data);

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("💫 Daily coletado!")
      .setDescription(`Você recebeu **${amount.toLocaleString()} Moon Coins**`)
      .setTimestamp()
      .setFooter({ text: `Solicitado por ${message.author.tag}` });

    message.reply({ embeds: [embed] });
  }
};
