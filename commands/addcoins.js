const fs = require("fs");
const path = require("path");
const { EmbedBuilder } = require("discord.js");

const dataPath = path.join(__dirname, "../data/dailyData.json");
const donoId = "1195515372275761374"; // id do dono

function loadData() {
  if (!fs.existsSync(dataPath)) return {};
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

module.exports = {
  name: "addcoins",
  description: "Adiciona Moon Coins para um usuário (somente dono)",

  async execute(message, args) {
    if (message.author.id !== donoId) return message.reply("❌ Apenas o dono pode usar esse comando!");

    const target = message.mentions.users.first();
    if (!target) return message.reply("❌ Mencione o usuário para receber as moedas.");
    const amount = parseInt(args[1]);
    if (!amount || amount <= 0) return message.reply("❌ Informe um valor válido.");

    const data = loadData();
    const userData = data[target.id] || { balance: 0, lastClaim: 0 };
    userData.balance += amount;
    data[target.id] = userData;
    saveData(data);

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("💸 Moon Coins adicionadas")
      .setDescription(`${target.tag} recebeu **${amount} Moon Coins**!\nSaldo atual: **${userData.balance} Moon Coins**`)
      .setTimestamp();

    message.reply({ embeds: [embed] });
  }
};
