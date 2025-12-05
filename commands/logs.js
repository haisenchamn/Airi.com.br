const fs = require("fs");
const path = require("path");
const configPath = path.join(__dirname, "../logsConfig.json");

let logsConfig = {};
if (fs.existsSync(configPath)) logsConfig = require(configPath);

module.exports = {
  name: "setlog",
  description: "Define canais diferentes para cada tipo de log.",
  async execute(message, args) {
    if (!message.member.permissions.has("Administrator"))
      return message.reply("❌ Apenas administradores podem usar este comando.");

    const tipo = args[0];
    const canal = message.mentions.channels.first();

    if (!tipo || !canal)
      return message.reply(
        "❌ Uso correto: `-setlog <tipo> #canal`\nTipos: `mensagem`, `membro`, `mod`"
      );

    const tiposValidos = {
      mensagem: "messageLog",
      membro: "memberLog",
      mod: "modLog"
    };

    const tipoKey = tiposValidos[tipo.toLowerCase()];
    if (!tipoKey)
      return message.reply(
        "❌ Tipo inválido. Use: `mensagem`, `membro` ou `mod`."
      );

    if (!logsConfig[message.guild.id]) logsConfig[message.guild.id] = {};
    logsConfig[message.guild.id][tipoKey] = canal.id;

    fs.writeFileSync(configPath, JSON.stringify(logsConfig, null, 2));
    message.reply(`✅ Canal de log para **${tipo}** definido como ${canal}.`);
  }
};
