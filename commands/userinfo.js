const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "userinfo",
  description: "Mostra informações sobre um usuário.",
  async execute(message, args) {
    try {
      const member = message.mentions.members.first() || message.member;
      const user = member.user;

      const embed = new EmbedBuilder()
        .setTitle(`👤 ${user.tag}`)
        .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 1024 }))
        .addFields(
          { name: "🆔 ID", value: user.id, inline: true },
          { name: "🤖 Bot?", value: user.bot ? "Sim" : "Não", inline: true },
          { name: "🟢 Status", value: member.presence?.status || "offline", inline: true },
          { name: "📅 Conta criada em", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
          { name: "📅 Entrou no servidor", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
          { name: "🎭 Funções", value: member.roles.cache.map(r => r).join(", ").replace(", @everyone", "") || "Nenhuma", inline: false }
        )
        .setColor("Random")
        .setFooter({ text: `Pedido por ${message.author.username}` })
        .setTimestamp();

      await message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send("Ocorreu um erro ao tentar mostrar as informações do usuário.");
    }
  }
};
