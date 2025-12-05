const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const fs = require("fs");
const path = require("path");

const mutesPath = path.join(__dirname, "../mutes.json");
if (!fs.existsSync(mutesPath)) fs.writeFileSync(mutesPath, "{}");

module.exports = {
  name: "mute",
  description: "Mutar um usuário e aplicar cargo Exilado",
  usage: "-mute @usuário [tempo] [motivo]",
  async execute(message, args) {
    // Apagar comando em 5s
    setTimeout(() => message.delete().catch(() => {}), 5000);

    const safeSend = async (content) => {
      const msg = await message.channel.send(content).catch(() => {});
      if (msg) setTimeout(() => msg.delete().catch(() => {}), 5000);
    };

    // Verifica permissão
    if (!message.member.permissions.has(PermissionsBitField.Flags.ModerateMembers))
      return safeSend("🚫 Você não tem permissão para usar este comando.");

    const target = message.mentions.members.first();
    if (!target) return safeSend("❌ Você precisa mencionar um usuário.");
    if (target.id === message.author.id) return safeSend("❌ Você não pode se mutar.");
    if (target.id === message.client.user.id) return safeSend("❌ Eu não posso ser mutado.");

    const timeArg = args[1];
    const reason = args.slice(2).join(" ") || "Nenhum motivo especificado.";

    function parseTime(time) {
      if (!time) return null;
      const match = time.match(/^(\d+)(s|m|h|d)$/);
      if (!match) return null;
      const value = parseInt(match[1]);
      const unit = match[2];
      return unit === "s" ? value * 1000 :
             unit === "m" ? value * 60 * 1000 :
             unit === "h" ? value * 60 * 60 * 1000 :
             unit === "d" ? value * 24 * 60 * 60 * 1000 : null;
    }

    const duration = parseTime(timeArg);

    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ModerateMembers))
      return safeSend("⚠️ Eu não tenho permissão para moderar membros.");

    // Criar ou pegar cargo Exilado
    let exiladoRole = message.guild.roles.cache.find(r => r.name === "Exilado");
    if (!exiladoRole) {
      try {
        exiladoRole = await message.guild.roles.create({
          name: "Exilado",
          color: "DarkGrey",
          reason: "Cargo de mute criado automaticamente",
        });

        message.guild.channels.cache.forEach(async (channel) => {
          await channel.permissionOverwrites.edit(exiladoRole, {
            ViewChannel: false,
            SendMessages: false,
            AddReactions: false,
            Connect: false,
          }).catch(() => {});
        });
      } catch {
        return safeSend("❌ Erro ao criar o cargo Exilado.");
      }
    }

    // Timeout (Discord)
    try {
      await target.timeout(duration || 28 * 24 * 60 * 60 * 1000, reason);
    } catch {
      return safeSend("❌ Não consegui aplicar o timeout.");
    }

    // Adiciona cargo
    if (!target.roles.cache.has(exiladoRole.id))
      await target.roles.add(exiladoRole).catch(() => {});

    // Salva mute em JSON
    const mutes = JSON.parse(fs.readFileSync(mutesPath, "utf8"));
    if (!mutes[message.guild.id]) mutes[message.guild.id] = {};
    mutes[message.guild.id][target.id] = {
      roleId: exiladoRole.id,
      expires: duration ? Date.now() + duration : null
    };
    fs.writeFileSync(mutesPath, JSON.stringify(mutes, null, 2));

    // Agendar remoção do cargo
    if (duration) {
      setTimeout(async () => {
        try {
          const updatedMutes = JSON.parse(fs.readFileSync(mutesPath, "utf8"));
          const muteInfo = updatedMutes[message.guild.id]?.[target.id];
          if (muteInfo) {
            await target.roles.remove(muteInfo.roleId).catch(() => {});
            delete updatedMutes[message.guild.id][target.id];
            fs.writeFileSync(mutesPath, JSON.stringify(updatedMutes, null, 2));
          }
        } catch {}
      }, duration);
    }

    // Mensagem privada pro usuário
    try {
      await target.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xff5555)
            .setTitle("🔇 Você foi silenciado!")
            .setDescription(
              `Você foi silenciado no servidor **${message.guild.name}**.\n\n` +
              (duration ? `> ⏳ **Duração:** ${timeArg}\n` : `> ⏳ **Duração:** Indefinida (28 dias máximo)\n`) +
              `> 🧾 **Motivo:** ${reason}\n` +
              `> 🚫 Você recebeu o cargo **Exilado** e não poderá ver ou enviar mensagens.`
            )
            .setFooter({ text: "Sistema de moderação automática" })
            .setTimestamp()
        ]
      });
    } catch {}

    // Embed no canal
    const embed = new EmbedBuilder()
      .setAuthor({ name: "🔇 Usuário Exilado", iconURL: message.client.user.displayAvatarURL() })
      .setColor(0xff5555)
      .setThumbnail(target.user.displayAvatarURL())
      .setDescription(
        `> 👤 **Usuário:** ${target.user.tag}\n` +
        (duration ? `> ⏳ **Duração do Timeout:** ${timeArg}\n` : `> ⏳ **Duração do Timeout:** Indefinida\n`) +
        `> 🧾 **Motivo:** ${reason}\n` +
        `> 🚫 O usuário recebeu o cargo **Exilado** e não poderá ver ou enviar mensagens.`
      )
      .setFooter({ text: `Moderador: ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    const botMsg = await message.channel.send({ embeds: [embed] }).catch(() => {});
    if (botMsg) setTimeout(() => botMsg.delete().catch(() => {}), 5000);
  },
};
