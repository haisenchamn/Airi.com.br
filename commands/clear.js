module.exports = {
  name: "clear",
  description: "Limpa mensagens do canal.",
  async execute(message, args) {
    if (!message.member.permissions.has("ManageMessages"))
      return message.reply("❌ Você não tem permissão para limpar mensagens.");

    const amount = parseInt(args[0]);
    if (!amount || amount < 1 || amount > 100) return message.reply("❌ Digite um número entre 1 e 100.");

    await message.channel.bulkDelete(amount, true);
    message.channel.send(`<a:uld_verificado:1444551897682939914> ${amount} mensagens foram apagadas.`).then(msg => setTimeout(() => msg.delete(), 5000));
  }
};
