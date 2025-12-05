const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "reroll",
  description: "Refaz o sorteio escolhendo um novo vencedor pelo ID da mensagem.",

  async execute(message, args) {
    const prefix = "-";
    if (!message.content.startsWith(prefix)) return;

    // Verifica permissão
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return message.reply("❌ Você não tem permissão para refazer sorteios.");
    }

    const msgId = args[0];
    if (!msgId) return message.reply("⚠️ Uso correto: `-reroll <id_da_mensagem>`");

    try {
      // Busca a mensagem do sorteio
      const sorteioMsg = await message.channel.messages.fetch(msgId).catch(() => null);
      if (!sorteioMsg) return message.reply("❌ Mensagem não encontrada.");

      const embed = sorteioMsg.embeds[0];
      if (!embed || !embed.description?.includes("🎉")) {
        return message.reply("❌ Essa mensagem não parece ser um sorteio válido.");
      }

      // Pega as reações 🎉
      await sorteioMsg.fetch(); // garante que está atualizado
      const reacao = sorteioMsg.reactions.cache.get("🎉");
      if (!reacao) return message.reply("❌ Nenhuma reação 🎉 encontrada nesse sorteio.");

      const usuarios = await reacao.users.fetch();
      const participantes = usuarios.filter(u => !u.bot).map(u => u);

      if (participantes.length === 0) {
        return message.channel.send("😕 Ninguém participou desse sorteio.");
      }

      // Escolher novo vencedor aleatório
      const novoVencedor = participantes[Math.floor(Math.random() * participantes.length)];

      // Extrair informações antigas do embed
      const premio = embed.description.match(/🎉 \*\*Prêmio:\*\* (.+)/)?.[1] || "Prêmio desconhecido";
      const host = embed.description.match(/👤 \*\*Host:\*\* (.+)/)?.[1] || "Desconhecido";

      // Criar embed de reroll
      const embedReroll = new EmbedBuilder()
        .setColor("#ffcc00")
        .setTitle("🔁 NOVO VENCEDOR DO SORTEIO 🎉")
        .setDescription(`🏆 **Prêmio:** ${premio}\n👑 **Novo vencedor:** <@${novoVencedor.id}>\n🎯 **Host:** ${host}`)
        .setFooter({ text: "Reroll realizado!" })
        .setTimestamp();

      await message.channel.send({ embeds: [embedReroll] });
    } catch (err) {
      console.error(err);
      message.reply("❌ Ocorreu um erro ao tentar refazer o sorteio. Verifique o ID e tente novamente.");
    }
  },
};