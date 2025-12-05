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
  name: "pay",
  description: "Paga moedas para outro usuário",
  async execute(message, args) {
    const data = loadData();

    if (args.length < 2) {
      return message.reply("Uso correto: `-pay @usuário <quantidade>`");
    }

    const user = message.mentions.users.first();
    if (!user) {
      return message.reply("Você precisa mencionar um usuário para pagar.");
    }

    const amount = parseInt(args[1], 10);
    if (isNaN(amount) || amount <= 0) {
      return message.reply("Digite um valor válido maior que zero.");
    }

    const payerId = message.author.id;
    const receiverId = user.id;

    if (!data[payerId]) data[payerId] = { balance: 0, lastDaily: null };
    if (!data[receiverId]) data[receiverId] = { balance: 0, lastDaily: null };

    if (data[payerId].balance < amount) {
      return message.reply("Saldo insuficiente para realizar o pagamento.");
    }

    // Atualiza saldos
    data[payerId].balance -= amount;
    data[receiverId].balance += amount;
    saveData(data);

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("💸 Pagamento realizado")
      .setDescription(`${message.author} pagou **${amount.toLocaleString()} Moon Coins** para ${user}.`)
      .setTimestamp();

    message.reply({ embeds: [embed] });
  }
};
