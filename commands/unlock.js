const { PermissionsBitField } = require("discord.js");

module.exports = {
  name: "unlock",
  description: "Desbloqueia o canal atual.",
  async execute(message) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels))
      return message.reply("❌ Você não tem permissão para isso.");

    await message.channel.permissionOverwrites.edit(message.guild.id, {
      SendMessages: true
    });

    message.reply("✅ Canal desbloqueado com sucesso!");
  }
};
