const { 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  EmbedBuilder 
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const vipPath = path.join(__dirname, "../vipuser.json");

/* ============================================================
   FUNÇÕES AUXILIARES
============================================================ */

const loadVIPs = () =>
  fs.existsSync(vipPath)
    ? JSON.parse(fs.readFileSync(vipPath, "utf8"))
    : { vipUsers: {} };

const saveVIPs = (data) =>
  fs.writeFileSync(vipPath, JSON.stringify(data, null, 2), "utf8");

const sendEphemeral = (interaction, text) =>
  interaction.reply({ content: text, ephemeral: true });

const collectUserMessage = (message, userId, time = 30000) =>
  message.channel.createMessageCollector({
    filter: (m) => m.author.id === userId,
    max: 1,
    time,
  });

/* ============================================================
   COMANDO PRINCIPAL
============================================================ */

module.exports = {
  name: "vip",
  description: "Gerencie seu VIP",

  async execute(message) {
    const vipData = loadVIPs();
    const userId = message.author.id;

    const vip = vipData.vipUsers[userId];
    if (!vip || vip.nivel < 2)
      return message.reply("🚫 Você precisa ser **VIP nível 2** para usar este comando.");

    const botUser = message.client.user;

    /* ============================================================
       EMBED DO PAINEL VIP
    ============================================================ */

    const embed = new EmbedBuilder()
      .setAuthor({ name: "💎 Painel VIP", iconURL: botUser.displayAvatarURL() })
      .setDescription(
        `✨ **Bem-vindo ao seu painel VIP, ${message.author.username}!**

Gerencie todos os seus benefícios exclusivos:

🛡️ Criar cargo VIP  
⚙️ Editar nome do cargo  
🎁 Dar cargo para alguém  
🎨 Alterar cor do cargo

💠 **Dê 2 boosts** no servidor para liberar um cargo personalizado!`
      )
      .setColor(0x1abc9c)
      .setThumbnail(botUser.displayAvatarURL())
      .setFooter({
        text: `VIP de ${message.author.tag} • Sistema exclusivo`,
        iconURL: message.author.displayAvatarURL(),
      })
      .setImage(
        "https://media.discordapp.net/attachments/1427445051482705921/1427458576225407107/image.png"
      );

    /* ============================================================
       BOTÕES DO PAINEL
    ============================================================ */

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("vip_create")
        .setLabel("Criar cargo VIP")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("💎"),

      new ButtonBuilder()
        .setCustomId("vip_edit")
        .setLabel("Editar cargo VIP")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("⚙️"),

      new ButtonBuilder()
        .setCustomId("vip_give")
        .setLabel("Dar cargo")
        .setStyle(ButtonStyle.Success)
        .setEmoji("🎁"),

      new ButtonBuilder()
        .setCustomId("vip_color")
        .setLabel("Escolher cor")
        .setStyle(ButtonStyle.Danger)
        .setEmoji("🎨")
    );

    const sent = await message.channel.send({ embeds: [embed], components: [row] });

    const collector = sent.createMessageComponentCollector({
      filter: (i) => i.user.id === userId,
      time: 120000,
    });

    /* ============================================================
       TRATAMENTO DOS BOTÕES
    ============================================================ */

    collector.on("collect", async (interaction) => {
      const guild = message.guild;
      const member = message.member;

      let role = vip.cargoId ? guild.roles.cache.get(vip.cargoId) : null;

      if (!role && vip.cargoId) {
        vip.cargoId = null;
        saveVIPs(vipData);
      }

      /* ========================= CRIAR CARGO ======================= */
      if (interaction.customId === "vip_create") {
        if (role) return sendEphemeral(interaction, "❌ Você já possui um cargo VIP.");

        role = await guild.roles.create({
          name: `${member.user.username} VIP`,
          color: 0x1abc9c,
          reason: "Cargo VIP criado pelo sistema",
        });

        vip.cargoId = role.id;
        member.roles.add(role).catch(() => {});
        saveVIPs(vipData);

        return sendEphemeral(interaction, `✅ Cargo VIP criado: ${role}`);
      }

      /* ========================= EDITAR NOME ======================= */
      if (interaction.customId === "vip_edit") {
        if (!role) return sendEphemeral(interaction, "❌ Você não possui um cargo VIP.");

        await sendEphemeral(interaction, "✏️ Digite o **novo nome** do seu cargo.");

        collectUserMessage(message, userId).on("collect", async (m) => {
          if (!role) return m.reply("❌ O cargo não existe mais.");

          await role.setName(m.content).catch(() =>
            m.reply("❌ Não foi possível alterar o nome.")
          );

          m.reply(`✅ Nome alterado para: **${m.content}**`);
        });
      }

      /* ========================= DAR CARGO ========================= */
      if (interaction.customId === "vip_give") {
        if (!role) return sendEphemeral(interaction, "❌ Você não possui um cargo VIP.");

        await sendEphemeral(interaction, "👤 Mencione o usuário que receberá o cargo.");

        collectUserMessage(message, userId).on("collect", async (m) => {
          const target = m.mentions.members.first();
          if (!target) return m.reply("❌ Usuário inválido.");

          target.roles.add(role).catch(() =>
            m.reply("❌ Erro ao adicionar o cargo.")
          );

          m.reply(`✅ Cargo VIP dado para **${target.user.tag}**`);
        });
      }

      /* ========================= ALTERAR COR ======================= */
      if (interaction.customId === "vip_color") {
        if (!role) return sendEphemeral(interaction, "❌ Você não possui um cargo VIP.");

        await sendEphemeral(interaction, "🎨 Envie a cor em HEX. Ex: `6e4dff`");

        collectUserMessage(message, userId).on("collect", async (m) => {
          let hex = m.content.replace("#", "");
          if (!/^([0-9A-F]{6})$/i.test(hex)) return m.reply("❌ HEX inválido.");

          await role.setColor(`#${hex}`).catch(() =>
            m.reply("❌ Não foi possível alterar a cor.")
          );

          m.reply(`✅ Cor atualizada para **#${hex}**`);
        });
      }
    });
  },
};
