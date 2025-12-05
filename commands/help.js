const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

module.exports = {
  name: "help",
  description: "Mostra todos os comandos do bot organizados em páginas com botões interativos",

  async execute(message) {
    const commands = message.client.commands;

    // 🗂️ CATEGORIAS (atualizadas conforme o que você passou)
    const categories = {
      "Moderação": [
        "ban",
        "kick",
        "mute",
        "lock",
        "unlock",
        "setlog",
        "clear",
        "off",
      ],
      "Utilidade": [
        "help",
        "userinfo",
        "avatar",
        "say",
        "halloween",
        "ticket",
        "close",
        "serverinfo",
        "addaliance",
        "aliances",
        "removealiance",
        "reroll",
        "sorteio",
      ],
      "Economia": [
        "daily",
        "balance",
        "bal",
        "addcoins",
        "shop",
        "buy",
        "top",
        "vip",
      ],
      "Diversão": [
        "ship",
      ],
    };

    // 💎 Comandos Premium (caso tenha)
    const premiumCommands = ["welcome"];

    // 🧩 Função para gerar campos de comandos
    const buildFields = (title, cmdNames) => {
      const list = cmdNames
        .map((cmdName) => {
          const cmd = commands.get(cmdName);
          if (!cmd) return null;
          return `\`-${cmd.name}\`: ${cmd.description || "Sem descrição"}`;
        })
        .filter(Boolean)
        .join("\n");

      return {
        name: `📂 ${title}`,
        value: list || "Nenhum comando disponível nesta categoria.",
        inline: false,
      };
    };

    // 📄 Cria as páginas do embed
    const pages = [];

    for (const [category, cmdNames] of Object.entries(categories)) {
      pages.push(
        new EmbedBuilder()
          .setTitle("📚 Painel de Comandos - Airi Bot")
          .setDescription(`✨ Comandos da categoria **${category}**.`)
          .addFields(buildFields(category, cmdNames))
          .setColor(0x1abc9c)
          .setThumbnail(message.client.user.displayAvatarURL())
          .setFooter({
            text: `Pedido por ${message.author.tag}`,
            iconURL: message.author.displayAvatarURL(),
          })
          .setTimestamp()
      );
    }

    // 💎 Página de comandos Premium
    if (premiumCommands.length > 0) {
      const premiumList = premiumCommands
        .map((cmdName) => {
          const cmd = commands.get(cmdName);
          return cmd
            ? `\`-${cmd.name}\` 🔒 **Premium** — ${cmd.description || "Sem descrição"}`
            : `\`-${cmdName}\` 🔒 **Premium**`;
        })
        .join("\n");

      pages.push(
        new EmbedBuilder()
          .setTitle("💎 Comandos Premium - Airi Bot")
          .setDescription(premiumList)
          .setColor(0xffc300)
          .setThumbnail(message.client.user.displayAvatarURL())
          .setFooter({
            text: `Pedido por ${message.author.tag}`,
            iconURL: message.author.displayAvatarURL(),
          })
          .setTimestamp()
      );
    }

    // 📁 Página “Outros” (caso sobre algo)
    const uncategorized = commands.filter(
      (cmd) =>
        !Object.values(categories).flat().includes(cmd.name) &&
        !premiumCommands.includes(cmd.name)
    );

    if (uncategorized.size > 0) {
      const uncategorizedList = uncategorized
        .map((cmd) => `\`-${cmd.name}\`: ${cmd.description || "Sem descrição"}`)
        .join("\n");

      pages.push(
        new EmbedBuilder()
          .setTitle("📁 Outros Comandos - Airi Bot")
          .setDescription(uncategorizedList)
          .setColor(0x5865f2)
          .setThumbnail(message.client.user.displayAvatarURL())
          .setFooter({
            text: `Pedido por ${message.author.tag}`,
            iconURL: message.author.displayAvatarURL(),
          })
          .setTimestamp()
      );
    }

    // 🔘 Sistema de Paginação
    let page = 0;
    const getRow = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("prev")
          .setLabel("⬅️ Voltar")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId("next")
          .setLabel("Avançar ➡️")
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === pages.length - 1)
      );

    const msg = await message.channel.send({
      embeds: [pages[page]],
      components: [getRow()],
    });

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 1000 * 60, // 1 minuto
    });

    collector.on("collect", async (i) => {
      if (i.customId === "next") page++;
      else if (i.customId === "prev") page--;

      await i.update({
        embeds: [pages[page]],
        components: [getRow()],
      });
    });

    collector.on("end", async () => {
      await msg.edit({
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId("prev")
              .setLabel("⬅️ Voltar")
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(true),
            new ButtonBuilder()
              .setCustomId("next")
              .setLabel("Avançar ➡️")
              .setStyle(ButtonStyle.Primary)
              .setDisabled(true)
          ),
        ],
      });
    });
  },
};
