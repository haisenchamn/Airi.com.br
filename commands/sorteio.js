const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "sorteio",
  description: "Cria um sorteio no servidor.",
  
  async execute(message, args) {
    const prefix = "-";
    if (!message.content.startsWith(prefix)) return;

    // Verifica permissão
    if (!message.member.permissions.has("ManageGuild")) {
      return message.reply("❌ Você não tem permissão para iniciar sorteios.");
    }

    // Apaga o comando após 5 segundos
    setTimeout(() => {
      if (message.deletable) message.delete().catch(() => {});
    }, 5000);

    // Argumentos esperados: tempo prêmio
    const tempo = args[0]; // Exemplo: 10m, 1h, 2d
    const premio = args.slice(1).join(" ");

    if (!tempo || !premio)
      return message.reply("⚠️ Uso correto: `-sorteio <tempo> <prêmio>`\nEx: `-sorteio 10m Nitro`");

    // Converter tempo pra ms
    const converterTempo = (str) => {
      const match = str.match(/^(\d+)(s|m|h|d)$/);
      if (!match) return null;
      const valor = parseInt(match[1]);
      const tipo = match[2];
      const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
      return valor * multipliers[tipo];
    };

    const duracao = converterTempo(tempo);
    if (!duracao) return message.reply("❌ Tempo inválido. Use: `10s`, `10m`, `1h`, `2d`.");

    // Criar embed
    const embed = new EmbedBuilder()
      .setColor("#ff7518")
      .setTitle("🎁 SORTEIO INICIADO! 🎉")
      .setDescription(
        `🎉 **Prêmio:** ${premio}
⏰ **Duração:** ${tempo}
👤 **Host:** ${message.author}
  
Clique em 🎉 para participar!`
      )
      .setFooter({ text: "Boa sorte a todos!" })
      .setTimestamp(Date.now() + duracao);

    const msg = await message.channel.send({ embeds: [embed] });
    await msg.react("🎉");

    // Esperar o tempo acabar
    setTimeout(async () => {
      const mensagemAtualizada = await message.channel.messages.fetch(msg.id);
      const reacao = mensagemAtualizada.reactions.cache.get("🎉");
      if (!reacao) return message.channel.send("❌ Nenhuma reação encontrada.");

      const usuarios = await reacao.users.fetch();
      const participantes = usuarios.filter(u => !u.bot).map(u => u);

      if (participantes.length === 0) {
        return message.channel.send("😕 Ninguém participou do sorteio.");
      }

      const vencedor = participantes[Math.floor(Math.random() * participantes.length)];

      const embedFinal = new EmbedBuilder()
        .setColor("#43B581")
        .setTitle("🎉 SORTEIO ENCERRADO 🎉")
        .setDescription(`🏆 **Prêmio:** ${premio}\n👑 **Vencedor:** ${vencedor}\n🎯 **Host:** ${message.author}`)
        .setFooter({ text: "Parabéns ao vencedor!" })
        .setTimestamp();

      await message.channel.send({ embeds: [embedFinal] });
    }, duracao);
  },
};
