module.exports = {
  name: "kick",
  description: "Expulsa um membro do servidor.",
  async execute(message, args) {
    if (!message.member.permissions.has("KickMembers"))
      return message.reply("❌ Você não tem permissão para expulsar membros.");

    const member = message.mentions.members.first();
    if (!member) return message.reply("❌ Mencione alguém para expulsar!");
    if (!member.kickable) return message.reply("❌ Não posso expulsar esse usuário!");

    await member.kick();
    message.reply(`✅ ${member.user.tag} foi expulso do servidor!`);
  }
};
