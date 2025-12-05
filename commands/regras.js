const { 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} = require("discord.js");

const prefix = "-";

// === LISTA DE USUÁRIOS PREMIUM ===
const premiumUsers = [
  "1195515372275761374",
];

// ================= EMBED DAS DIRETRIZES =================
const diretrizesEmbed = new EmbedBuilder()
  .setColor("#8b5cf6")
  .setTitle("<:uld_ymodshield:1444727934207135945> Diretrizes do Discord")
  .setDescription(
`Para que todos tenham uma experiência positiva, pedimos que sigam nossas diretrizes.
Essas regras existem para manter o servidor **seguro, respeitoso e divertido para todos**.

É importante ler e compreender todas as políticas, lembrando que situações específicas podem ocorrer.
Nesses casos, a equipe poderá intervir para manter o ambiente saudável.

<:uld_i:1444727675406258227> **Termos do Discord**
Todos os membros devem seguir rigorosamente os Termos de Serviço e as Diretrizes da Comunidade.`
  )
  .setImage("https://media.discordapp.net/attachments/1444477210798067862/1444889056214388917/image.png?ex=692e594b&is=692d07cb&hm=ff0731a6f22e217019ffe75c9ff31f4bc540eed24b407fef709282d6831b2cad&=&format=webp&quality=lossless")
  .setFooter({ text: "Unloved — Mantenha-se seguro e siga as regras do Discord." });

const diretrizesButtons = new ActionRowBuilder().addComponents(
  new ButtonBuilder()
    .setLabel("Termos do Discord")
    .setStyle(ButtonStyle.Link)
    .setURL("https://discord.com/terms"),
  new ButtonBuilder()
    .setLabel("Diretrizes da Comunidade")
    .setStyle(ButtonStyle.Link)
    .setURL("https://discord.com/guidelines")
);

// ================= EXPORT PARA O HANDLER =================
module.exports = {
  name: "diretrizes",
  description: "Mostra as diretrizes do Discord",

  run: async (client, message, args) => {
    if (!message.content.startsWith(prefix)) return;

    const command = message.content.slice(prefix.length).trim().split(/ +/g)[0].toLowerCase();
    if (command !== "diretrizes") return;

    // =================== CHECK DE PREMIUM ===================
    if (!premiumUsers.includes(message.author.id)) {
      return message.reply("🚫 | Este comando é exclusivo para **usuários Premium**.");
    }
    // ========================================================

    message.channel.send({
      embeds: [diretrizesEmbed],
      components: [diretrizesButtons]
    });
  }
};
