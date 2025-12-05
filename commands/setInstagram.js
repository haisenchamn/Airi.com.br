const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'set',
  description: 'Configura o canal para o Instagram',
  usage: '-set instagram #canal',
  async execute(message, args) {
    if (args.length !== 2 || args[0].toLowerCase() !== 'instagram') {
      return message.reply('Uso correto: -set instagram #canal');
    }

    const channel = message.mentions.channels.first();
    if (!channel) return message.reply('Você precisa mencionar um canal válido.');

    const configPath = path.join(__dirname, '..', 'instagramChannels.json');
    let config = {};
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }

    config[message.guild.id] = channel.id;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

    return message.channel.send(`Canal para Instagram configurado para ${channel}`);
  }
};
