const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "avatar",
  description: "Mostra o avatar de um usuário.",
  async execute(message, args) {
    try {
      // Pega o usuário mencionado ou o autor
      const user = message.mentions.users.first() || message.author;

      // Cria o embed
      const embed = new EmbedBuilder()
        .setTitle(`${user.username}`) // só o nick, sem #
        .setImage(user.displayAvatarURL({ dynamic: true, size: 1024 }))
        .setColor("Random")
        .setFooter({ text: `Você não é feio e sim desbunito` })

      await message.channel.send({ embeds: [embed] });

    } catch (error) {
      console.error(error);
      message.channel.send("Ocorreu um erro ao tentar mostrar o avatar.");
    }
  }
};
