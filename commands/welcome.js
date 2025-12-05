const { PermissionsBitField } = require("discord.js");
const fs = require("fs");
const fsPromises = fs.promises;
const path = require("path");

// Caminho do config de boas-vindas
const configPath = path.join(__dirname, "../welcomeConfig.json");

// Lista de usuários premium (adicione mais IDs se quiser)
const premiumUsers = ["1195515372275761374"];

module.exports = {
  name: "welcome",
  description: "Configura o canal de boas-vindas (comando premium)",

  async execute(message, args) {
    try {
      // 🔒 Verifica se é usuário premium
      if (!premiumUsers.includes(message.author.id)) {
        return message.reply("🚫 Este comando é exclusivo para usuários **Premium**.");
      }

      // Não rodar em DM
      if (!message.guild) {
        return message.reply("❌ Esse comando só pode ser usado em servidores.");
      }

      // Permissão
      if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return message.reply("❌ Você precisa de permissão de **Gerenciar Servidor** para usar este comando.");
      }

      // Tenta pegar canal por menção, por ID ou por nome
      const mentionChannel = message.mentions.channels.first();
      const idArg = args && args[0] ? args[0].replace(/[<#>]/g, "") : null;
      let channel = mentionChannel || (idArg ? message.guild.channels.cache.get(idArg) : null);

      // Se não encontrado por menção/ID, tenta procurar por nome
      if (!channel && args && args.length > 0) {
        const name = args.join(" ").toLowerCase();
        channel = message.guild.channels.cache.find(c => c.name && c.name.toLowerCase() === name);
      }

      if (!channel) {
        return message.reply("❌ Você precisa mencionar um canal, fornecer o ID do canal ou o nome exato do canal.");
      }

      // Carrega o config atual (não usar require por cache)
      let welcomeConfig = {};
      if (fs.existsSync(configPath)) {
        const raw = await fsPromises.readFile(configPath, "utf8");
        try {
          welcomeConfig = JSON.parse(raw || "{}");
        } catch (err) {
          console.error("welcomeConfig.json inválido, sobrescrevendo:", err);
          welcomeConfig = {};
        }
      }

      welcomeConfig[message.guild.id] = { channelId: channel.id };

      // Escreve o arquivo (cria se não existir)
      await fsPromises.writeFile(configPath, JSON.stringify(welcomeConfig, null, 2), "utf8");

      return message.reply(`✅ Canal de boas-vindas configurado em ${channel}`);
    } catch (err) {
      console.error("Erro no comando welcome:", err);
      return message.reply("❌ Ocorreu um erro ao configurar o canal. Verifique os logs do bot.");
    }
  }
};
