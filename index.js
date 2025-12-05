require("dotenv").config();
const { 
  Client, GatewayIntentBits, Partials, Collection, PermissionsBitField, 
  ActivityType, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  userMention
} = require("discord.js");
const fs = require("fs");
const path = require("path");
const storage = require('./commands/armazenamento');

/* ---------------- CLIENT ---------------- */
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.commands = new Collection();

/* ---------------- CARREGAR COMANDOS ---------------- */
const commandsPath = path.join(__dirname, "commands");
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));
  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    client.commands.set(command.name, command);
  }
}

/* ---------------- CONFIG ---------------- */
let config = {};
const configPath = path.join(__dirname, "config.json");
if (fs.existsSync(configPath)) config = require(configPath);

/* ---------------- INSTAGRAM CHANNELS ---------------- */
const instagramConfigPath = path.join(__dirname, "instagramChannels.json");
let instagramChannels = {};
if (fs.existsSync(instagramConfigPath)) {
  instagramChannels = JSON.parse(fs.readFileSync(instagramConfigPath, "utf8"));
}

/* ---------------- ARMAZENAMENTO MEMÓRIA ---------------- */
// Comentários e likes: { messageId: { comments: { userId: [comentarios] }, likes: Set(userIds) } }
const commentsMap = new Map();

/* ---------------- VARIÁVEIS GERAIS ---------------- */
const PREFIX = "-";
const donoId = "1426008500693237790"; // Seu ID
const bannedWords = ["hitler", "nazismo", "nazi", "estupro", "estrupo", "nuke", "raid", "paneleiro", "paneleira", "cp", "Cp", "cpzada"];
const deleteLinks = true;
const maxMentions = 6;

const spamWindowMs = 5000;
const spamMaxMessages = 4;

const messageLogs = new Map();
const warnCounts = new Map();

/* ---------------- FUNÇÕES AUX ---------------- */
function containsLink(text) {
  return /(https?:\/\/[^\s]+)/i.test(text);
}
function containsGifLink(text) {
  return /(https?:\/\/[^\s]+\.(gif|gifv)|tenor\.com\/view\/|giphy\.com\/gifs\/)/i.test(text);
}
function containsBannedWord(text) {
  return bannedWords.some(w => text.toLowerCase().includes(w.toLowerCase()));
}
async function logToChannel(guild, msg) {
  try {
    const guildConf = config[guild.id];
    if (!guildConf || !guildConf.logChannel) return;
    const channel = guild.channels.cache.get(guildConf.logChannel);
    if (channel) await channel.send({ content: msg });
  } catch (err) {
    console.error("Erro ao logar:", err);
  }
}

// Função para atualizar os botões da mensagem Instagram
async function updateInstagramButtons(channel, messageId, messageComments) {
  try {
    const webhooks = await channel.fetchWebhooks();
    const webhook = webhooks.find(wh => wh.name === 'InstagramWebhook');
    if (!webhook) throw new Error('Webhook InstagramWebhook não encontrado.');

    const likeCount = messageComments.likes.size;
    const commentCount = Object.values(messageComments.comments).reduce((acc, arr) => acc + arr.length, 0);

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`like_${messageId}`)
          .setEmoji('<:uld_purpleheart:1444538980074000575>')
          .setLabel(`${likeCount}`)
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`comment_${messageId}`)
          .setEmoji('<:uld_comment:1444539672033230909>')
          .setLabel(`${commentCount}`)
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`view_${messageId}`)
          .setEmoji('<:uld_q:1444541869714309244>')
          .setStyle(ButtonStyle.Secondary),
      );

    await webhook.editMessage(messageId, { components: [row] });
  } catch (err) {
    console.error("Erro ao atualizar botões:", err);
  }
}

/* ---------------- PRESENÇA ---------------- */
client.once("ready", () => {
  console.log(`🤖 Bot online como ${client.user.tag}`);
  client.user.setPresence({
    activities: [{ name: "feito por okkottsyu", type: ActivityType.Playing }],
    status: "online"
  });
});

/* ---------------- EVENTOS ---------------- */

// Unificando o evento guildMemberAdd
client.on("guildMemberAdd", async (member) => {
  const guild = member.guild;

  // Banimento automático / Anti-alt
  const bannedPath = path.join(__dirname, "banned.json");
  let bannedList = { ids: [] };
  if (fs.existsSync(bannedPath)) {
    bannedList = JSON.parse(fs.readFileSync(bannedPath, "utf8"));
  }

  if (bannedList.ids.includes(member.id)) {
    try {
      await member.ban({ reason: "Banimento automático (ID na blacklist permanente)" });
      console.log(`[BAN AUTO] ${member.user.tag} (${member.id}) foi banido automaticamente ao entrar.`);
    } catch (err) {
      console.error("Falha ao banir automaticamente:", err);
    }
    return;
  }

  const diasMinimos = 7;
  const idadeConta = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);

  if (idadeConta < diasMinimos) {
    try {
      await member.kick(`Conta nova demais (${idadeConta.toFixed(1)} dias de criação)`);
      console.log(`[ANTI-ALT] ${member.user.tag} foi expulso — conta criada há ${idadeConta.toFixed(1)} dias.`);
    } catch (err) {
      console.error("Erro ao expulsar conta nova:", err);
    }
    return;
  }

  // Boas-vindas
 try {
  const welcomePath = path.join(__dirname, "welcomeConfig.json");
  if (!fs.existsSync(welcomePath)) return;

  const rawData = fs.readFileSync(welcomePath, "utf-8");
  const welcomeConfig = JSON.parse(rawData);
  const guildConfig = welcomeConfig?.[guild.id];
  if (!guildConfig?.channelId) return;

  const channel = guild.channels.cache.get(guildConfig.channelId);
  if (!channel || !channel.permissionsFor(guild.members.me).has("SendMessages")) return;

  const roleMention = "<@&1444745158687064104>"; // ID da role
  const userMention = `${member}`; // já é a menção do usuário

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("<a:07kuromiheart:1444728956661272718> Unloved")
    .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
    .setImage("https://media.discordapp.net/attachments/1421358823050051702/1444726507053252791/image.png?ex=692dc1e9&is=692c7069&hm=70a51adeed3943e05e42bf942addd4a0d82364ad6c9ae19b9c1a501f3f3840e2&=&format=webp&quality=lossless")
    .setDescription(
      `**Seja Bem-vindo(a), ${member} Ao nosso servidor!** 

Que bom que você chegou! Aqui você vai encontrar um espaço legal para se divertir e fazer amigos.

Para começar, dê uma olhada nestes canais importantes:

• <a:uld_arrow:1444556365568806933> <:uld_i:1444727675406258227> Leia as regras para evitar problemas: <#1444477210798067862>  
• <a:uld_arrow:1444556365568806933> <:uld_ymodshield:1444727934207135945> Quer entrar para a staff? Confira as informações: <#1444553032481378374>  
• <a:uld_arrow:1444556365568806933> <:uld_nitroboost:1444728062200512596> Quer apoiar o servidor como booster? Saiba como aqui: <#1444482213780521074>  
• <a:uld_arrow:1444556365568806933> <:uld_diamond:1444728156610232491> Interesse em um VIP exclusivo? Veja mais em: <#1444482214724374628>

Se precisar de ajuda, não hesite em chamar a equipe!
`
    )
    .setFooter({ text: `ID do usuário: ${member.user.id}` })
    .setTimestamp();

  await channel.send({ content: `${roleMention} ${userMention}`, embeds: [embed] });
  await logToChannel(guild, `👤 Novo membro entrou: ${member.user.tag}`);

} catch (error) {
  console.error(`[ERRO] Boas-vindas (${guild.name}):`, error);
}

  // Logs de novo membro
  try {
    const logsConfig = require("./logsConfig.json");
    const logId = logsConfig[guild.id]?.memberLog;
    if (logId) {
      const canal = guild.channels.cache.get(logId);
      if (canal) {
        const embed = new EmbedBuilder()
          .setTitle("👋 Novo membro")
          .setDescription(`${member.user} entrou no servidor.`)
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .setColor("Green")
          .setTimestamp();

        await canal.send({ embeds: [embed] });
      }
    }
  } catch (err) {
    console.error("Erro ao enviar log de novo membro:", err);
  }
});

// Unificando moderação e comandos prefixados
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  // Quando mencionam o bot diretamente (não vale reply)
if (
  message.mentions.users.has(client.user.id) && // marcou o bot
  (!message.reference || message.reference.messageId === null) // não está respondendo nada
) {
    const reply = await message.channel.send(
      `👋 Olá ${message.author}, para utilizar meus comandos digite \`-help\`!`
    );

    setTimeout(() => reply.delete().catch(() => {}), 5000);
    return;
}

  const content = message.content || "";
  const promotorRole = "1426438950590877787";
  const cavaleiroRole = "1426082093364154398";
  const parceriasChannel = "1426072166994149406";
  const chatGeralChannel = "1426071519259398295";

  // Palavras proibidas
  if (containsBannedWord(content)) {
    await message.delete().catch(() => {});
    const warns = (warnCounts.get(message.author.id) || 0) + 1;
    warnCounts.set(message.author.id, warns);
    const warnMsg = await message.channel.send(`${message.author}, evite usar palavras proibidas!`);
    setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
    await logToChannel(message.guild, `AutoMod: ${message.author.tag} usou palavra proibida.`);
    return;
  }

  // Links
  if (deleteLinks && containsLink(content)) {
    if (message.author.id === donoId) return;
    const isPromotor = message.member.roles.cache.has(promotorRole);
    const isInParcerias = message.channel.id === parceriasChannel;
    const isCavaleiro = message.member.roles.cache.has(cavaleiroRole);
    const isInGeral = message.channel.id === chatGeralChannel;
    const isGifLink = containsGifLink(content);

    if (isCavaleiro && isInGeral && isGifLink) return;
    if (isPromotor && isInParcerias) return;

    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      await message.delete().catch(() => {});
      const warnMsg = await message.channel.send(`${message.author}, postar links não é permitido.`);
      setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
      await logToChannel(message.guild, `AutoMod: link removido de ${message.author.tag}.`);
      return;
    }
  }

  // Menções em massa
  const mentionCount = message.mentions.users.size + message.mentions.roles.size;
  if (mentionCount >= maxMentions && !message.member.permissions.has(PermissionsBitField.Flags.MentionEveryone)) {
    await message.delete().catch(() => {});
    const warnMsg = await message.channel.send(`${message.author}, não mencione tantas pessoas/roles de uma vez.`);
    setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
    await logToChannel(message.guild, `AutoMod: menções em massa por ${message.author.tag}.`);
    return;
  }

  // Anti-spam
  const now = Date.now();
  const arr = messageLogs.get(message.author.id) || [];
  const filtered = arr.filter(ts => now - ts < spamWindowMs);
  filtered.push(now);
  messageLogs.set(message.author.id, filtered);

  if (filtered.length >= spamMaxMessages) {
    try {
      const fetched = await message.channel.messages.fetch({ limit: 20 });
      const userMessages = fetched.filter(m => m.author.id === message.author.id);
      await message.channel.bulkDelete(userMessages, true);
    } catch (err) {
      console.error("Erro ao apagar mensagens de spam:", err);
    }

    try {
      const warnMsg = await message.channel.send(`⚠️ ${message.author}, pare de spammar! Suas mensagens foram removidas.`);
      setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
      await logToChannel(message.guild, `AntiSpam: ${message.author.tag} enviou mensagens muito rápido e teve o conteúdo apagado.`);
    } catch (err) {
      console.error("Erro ao mandar aviso de spam:", err);
    }

    messageLogs.delete(message.author.id);
    return;
  }

  // Comandos prefixados
  if (!content.startsWith(PREFIX)) return;

  const args = content.slice(PREFIX.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);
  if (!command) return;

  try {
    // alguns dos seus comandos podem usar (message, args) ou (client, message, args)
    // você carregou comandos variando entre estilos. Eu mantenho a chamada genérica:
    if (typeof command.execute === "function") {
      await command.execute(message, args);
    } else if (typeof command.run === "function") {
      await command.run(client, message, args);
    } else {
      console.warn(`Comando ${commandName} não possui execute nem run.`);
    }
  } catch (err) {
    console.error(err);
    message.reply("❌ Ocorreu um erro ao executar esse comando!");
  }
});

/* ---------------- LOGS ---------------- */
const logsConfig = require("./logsConfig.json");

client.on("messageDelete", async (message) => {
  if (!message.guild || message.author?.bot) return;
  const logId = logsConfig[message.guild.id]?.messageLog;
  if (!logId) return;

  const canal = message.guild.channels.cache.get(logId);
  if (!canal) return;

  const embed = new EmbedBuilder()
    .setTitle("🗑️ Mensagem apagada")
    .setDescription(`**Autor:** ${message.author}\n**Canal:** ${message.channel}`)
    .addFields({ name: "Conteúdo:", value: message.content || "*[sem conteúdo]*" })
    .setColor("Red")
    .setTimestamp();

  canal.send({ embeds: [embed] });
});

/* ---------------- INSTAGRAM POSTAGEM COM BOTÕES ---------------- */

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!message.guild) return;

  const channelId = instagramChannels[message.guild.id];
  if (!channelId || message.channel.id !== channelId) return;

  const attachment = message.attachments.first();
  if (!attachment || !attachment.contentType?.startsWith('image/')) return;

  // Pega ou cria webhook
  let webhooks = await message.channel.fetchWebhooks();
  let webhook = webhooks.find(wh => wh.name === 'InstagramWebhook');
  if (!webhook) {
    webhook = await message.channel.createWebhook({
      name: 'InstagramWebhook',
      avatar: client.user.displayAvatarURL(),
    });
  }

  // Envia via webhook para manter nome/avatar do user
  await webhook.send({
    content: `<@${message.author.id}> ${message.content || ''}`,
    username: message.author.username,
    avatarURL: message.author.displayAvatarURL({ dynamic: true }),
    files: [attachment.url],
  }).then(async sentMessage => {
    storage.ensureMessage(sentMessage.id);
  
    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`like_${sentMessage.id}`)
          .setEmoji('<:purpleheart:1279095580756414535>')
          .setLabel('0')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`comment_${sentMessage.id}`)
          .setEmoji('<:uld_comment:1444539672033230909>')
          .setLabel('0')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`view_${sentMessage.id}`)
          .setEmoji('<:uld_q:1444541869714309244>')
          .setStyle(ButtonStyle.Secondary),
      );
  
    await webhook.editMessage(sentMessage.id, { components: [row] });
  });  

  // Deleta mensagem original
  await message.delete().catch(() => {});
});

/* ---------------- INTERAÇÕES DE BOTÃO E MODAL ---------------- */
client.on('interactionCreate', async interaction => {
  if (!interaction.isButton() && !interaction.isModalSubmit()) return;

  if (interaction.isButton()) {
    const [action, messageId] = interaction.customId.split('_');
    if (!messageId) return;

    storage.ensureMessage(messageId);
    const likesSet = storage.getLikes(messageId);
    const commentsObj = storage.getComments(messageId);

    if (action === 'like') {
      if (storage.hasLiked(messageId, interaction.user.id)) {
        storage.removeLike(messageId, interaction.user.id);
        await interaction.reply({ content: 'Você removeu seu "Amei".', ephemeral: true });
      } else {
        storage.addLike(messageId, interaction.user.id);
        await interaction.reply({ content: 'Você curtiu esta publicação com sucesso!', ephemeral: true });
      }
    }

    if (action === 'comment') {
      const modal = new ModalBuilder()
        .setCustomId(`commentModal_${messageId}`)
        .setTitle('Digite seu comentário');

      const input = new TextInputBuilder()
        .setCustomId('commentInput')
        .setLabel('Comentário')
        .setStyle(TextInputStyle.Paragraph)
        .setMinLength(1)
        .setMaxLength(200)
        .setPlaceholder('Escreva seu comentário aqui...')
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(input));

      await interaction.showModal(modal);
      return;
    }

    if (action === 'view') {
      let text = "📋 **Comentários:**\n\n";
      const allComments = [];

      for (const [userId, userComments] of Object.entries(commentsObj)) {
        userComments.forEach(c => {
          allComments.push({ userId, comment: c });
        });
      }

      if (allComments.length === 0) {
        text = "Nenhum comentário ainda.";
      } else {
        allComments.forEach(({ userId, comment }) => {
          text += `> <@${userId}>: ${comment}\n`;
        });
      }

      if (text.length > 2000) text = text.slice(0, 1997) + "...";

      await interaction.reply({ content: text, ephemeral: true });
      return;
    }

    // Atualiza botões (likes e comments)
    try {
      const webhooks = await interaction.channel.fetchWebhooks();
      const webhook = webhooks.find(wh => wh.name === 'InstagramWebhook');
      if (!webhook) throw new Error('Webhook InstagramWebhook não encontrado.');

      const likeCount = storage.getLikes(messageId).size;
      const commentCount = Object.values(storage.getComments(messageId)).reduce((acc, arr) => acc + arr.length, 0);

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`like_${messageId}`)
            .setEmoji('<:purpleheart:1279095580756414535>')
            .setLabel(`${likeCount}`)
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`comment_${messageId}`)
            .setEmoji('<:uld_comment:1444539672033230909>')
            .setLabel(`${commentCount}`)
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`view_${messageId}`)
            .setEmoji('<:uld_q:1444541869714309244>')
            .setStyle(ButtonStyle.Secondary),
        );

      await webhook.editMessage(messageId, { components: [row] });
    } catch (err) {
      console.error("Erro ao atualizar botões:", err);
    }
  }

  else if (interaction.isModalSubmit()) {
    if (!interaction.customId.startsWith('commentModal_')) return;

    const messageId = interaction.customId.split('_')[1];
    const comment = interaction.fields.getTextInputValue('commentInput').trim();

    if (!comment) return interaction.reply({ content: "Comentário não pode ser vazio.", ephemeral: true });

    storage.addComment(messageId, interaction.user.id, comment);

    // Atualiza botão de comentários
    try {
      const webhooks = await interaction.channel.fetchWebhooks();
      const webhook = webhooks.find(wh => wh.name === 'InstagramWebhook');
      if (!webhook) throw new Error('Webhook InstagramWebhook não encontrado.');

      const likeCount = storage.getLikes(messageId).size;
      const commentCount = Object.values(storage.getComments(messageId)).reduce((acc, arr) => acc + arr.length, 0);

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`like_${messageId}`)
            .setEmoji("<:purpleheart:1279095580756414535>")
            .setLabel(`${likeCount}`)
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`comment_${messageId}`)
            .setEmoji("<:uld_comment:1444539672033230909>")
            .setLabel(`${commentCount}`)
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`view_${messageId}`)
            .setEmoji("<:uld_q:1444541869714309244>")
            .setStyle(ButtonStyle.Secondary),
        );

      await webhook.editMessage(messageId, { components: [row] });
    } catch (err) {
      console.error("Erro ao atualizar botões:", err);
    }

    await interaction.reply({ content: "Comentário enviado com sucesso!", ephemeral: true });
  }
});

// ---------- LOGIN ----------
client.login(process.env.TOKEN);
