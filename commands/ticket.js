const { ChannelType } = require("discord.js");

module.exports = {
  name: "ticket",
  description: "Cria um ticket de suporte!",

  async execute(message, args) {
    const guild = message.guild;
    const user = message.author;

    // Verifica se já existe ticket
    const existingChannel = guild.channels.cache.find(
      c => c.name === `ticket-${user.username.toLowerCase()}`
    );

    if (existingChannel) {
      return message.reply(`❌ Você já tem um ticket aberto: ${existingChannel}`);
    }

    // Cria canal de texto privado
    const ticketChannel = await guild.channels.create({
      name: `ticket-${user.username.toLowerCase()}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: guild.id, deny: ["ViewChannel"] },
        { id: user.id, allow: ["ViewChannel", "SendMessages", "ReadMessageHistory"] }
      ]
    });

    await ticketChannel.send(`Olá ${user}, seu ticket foi criado!`);
    await message.reply(`✅ Ticket criado: ${ticketChannel}`);
  }
};
