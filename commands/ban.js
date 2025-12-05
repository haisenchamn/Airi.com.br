const fs = require("fs");
const path = require("path");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "ban",
  description: "Bane permanentemente um usuário pelo ID.",

  async execute(message, args) {
    const prefix = "-";
    if (!message.content.startsWith(prefix)) return;

    // Apaga a mensagem do comando após 5s
    setTimeout(() => {
      message.delete().catch(() => {});
    }, 5000);

    // Verifica permissão do autor
    if (!message.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return message.reply("❌ Você não tem permissão para banir membros.");
    }

    // Verifica permissão do bot
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return message.reply("❌ Eu não tenho permissão para banir membros.");
    }

    const userId = args[0];
    if (!userId) {
      return message.reply("❌ Forneça o **ID** do usuário que deseja banir.\nExemplo: `-ban 123456789012345678`");
    }

    // Caminho do arquivo de blacklist
    const bannedPath = path.join(__dirname, "..", "banned.json");

    let bannedList = { ids: [] };
    if (fs.existsSync(bannedPath)) {
      bannedList = JSON.parse(fs.readFileSync(bannedPath, "utf8"));
    }

    // Se o ID já estiver banido
    if (bannedList.ids.includes(userId)) {
      return message.reply("⚠️ Esse usuário já está na blacklist permanente.");
    }

    try {
      await message.guild.members.ban(userId, { reason: "Banimento permanente via comando" });

      // Adiciona o ID à blacklist
      bannedList.ids.push(userId);
      fs.writeFileSync(bannedPath, JSON.stringify(bannedList, null, 2));

      const embed = new EmbedBuilder()
        .setColor("Red")
        .setTitle("🚫 Banimento Permanente")
        .setDescription(`O usuário com o ID **${userId}** foi banido permanentemente do servidor.`)
        .addFields(
          { name: "👤 Executor", value: `${message.author.tag}`, inline: true },
          { name: "📅 Data", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
        )
        .setFooter({ text: "Ban adicionado à blacklist global" })
        .setTimestamp();

      await message.channel.send({ embeds: [embed] });

    } catch (error) {
      console.error(error);
      message.reply("❌ Não foi possível banir esse usuário. Verifique se o ID é válido ou se tenho permissão.");
    }
  },
};
