const fs = require("fs");
const path = require("path");
const { EmbedBuilder } = require("discord.js");

const dataPath = path.join(__dirname, "../data/dailyData.json");

function loadData() {
  if (!fs.existsSync(dataPath)) return {};
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

module.exports = {
  name: "bal",
  description: "Mostra o saldo de Moon Coins de um usuário",
  async execute(message, args) {
    const data = loadData();
    let user = message.mentions.users.first() || message.author;

    if (!data[user.id]) data[user.id] = { balance: 0, lastDaily: null };

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle(`💰 Saldo de ${user.tag}`)
      .setDescription(`💫 **${data[user.id].balance.toLocaleString()} Moon Coins**`)
      .setTimestamp()
      .setFooter({ text: `Solicitado por ${message.author.tag}` });

    message.reply({ embeds: [embed] });
  }
};
