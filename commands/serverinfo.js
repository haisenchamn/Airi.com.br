const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "serverinfo",
  description: "Mostra informações do servidor.",
  async execute(message) {
    try {
      const guild = message.guild;

      const embed = new EmbedBuilder()
        .setTitle(`🏰 ${guild.name}`)
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .addFields(
          { name: "🆔 ID do servidor", value: guild.id, inline: true },
          { name: "👑 Dono", value: `<@${guild.ownerId}>`, inline: true },
          { name: "👥 Membros", value: `${guild.memberCount}`, inline: true },
          { name: "📂 Canais", value: `${guild.channels.cache.size}`, inline: true },
          { name: "📅 Criado em", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
          { name: "⚡ Boosts", value: `${guild.premiumSubscriptionCount || 0}`, inline: true }
        )
        .setColor("Random")
        .setFooter({ text: `Pedido por ${message.author.username}` })
        .setTimestamp();

      await message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send("Ocorreu um erro ao tentar mostrar as informações do servidor.");
    }
  }
};
