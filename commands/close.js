const { ChannelType, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "close",
  description: "Fecha o ticket atual!",

  async execute(message, args) {
    const channel = message.channel;
    const user = message.author;

    // Checa se é um ticket
    if (!channel.name.startsWith("ticket-")) {
      return message.reply("❌ Este comando só pode ser usado dentro de um ticket!");
    }

    // Pega o dono do ticket pelo nome do canal
    const ownerId = channel.name.replace("ticket-", "");

    // Checa se quem executa é o dono ou tem permissão
    if (user.username.toLowerCase() !== ownerId && !message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return message.reply("❌ Apenas o dono do ticket ou alguém com permissão de gerenciar canais pode fechar.");
    }

    // Mensagem no canal do ticket
    await channel.send(`✅ Ticket fechado por ${user.tag}. O canal será deletado em 5 segundos...`);

    // Tenta enviar DM para o dono do ticket
    try {
      const member = message.guild.members.cache.find(m => m.user.username.toLowerCase() === ownerId);
      if (member) {
        await member.send(`Seu ticket "${channel.name}" foi resolvido! ✅ Conflito, dúvida, denúncia ou sugestão foi atendido.`);
      }
    } catch (err) {
      console.error("Não foi possível enviar DM:", err);
    }

    // Deleta o canal em 5 segundos
    setTimeout(() => channel.delete().catch(() => {}), 5000);
  }
};
