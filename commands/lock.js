const { PermissionsBitField } = require("discord.js");

module.exports = {
  name: "lock",
  description: "Bloqueia o canal atual.",
  async execute(message) {
    try {
      // Ignora mensagens de outros bots
      if (message.author.bot) return;

      // Verifica permissões
      if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
        const reply = await message.reply("❌ Você não tem permissão pra isso.");
        setTimeout(() => reply.delete().catch(() => {}), 3000);
        return;
      }

      // Bloqueia o canal
      await message.channel.permissionOverwrites.edit(message.guild.id, {
        SendMessages: false
      });

      // Mensagem de confirmação
      const reply = await message.reply("<a:uld_loading:1444533896359182336> Canal bloqueado com sucesso!");
      setTimeout(() => reply.delete().catch(() => {}), 3000);

      // Apaga a mensagem do usuário se for humano
      if (!message.author.bot) {
        message.delete().catch(() => {});
      }

    } catch (error) {
      console.error("Erro no comando lock:", error);
    }
  }
};
