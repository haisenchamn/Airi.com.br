module.exports = {
    name: "say",
    description: "Faz o bot repetir uma mensagem.",
    async execute(message, args) {
      if (!args.length) return message.reply("❌ Escreve algo para eu repetir!");
      const text = args.join(" ");
      message.channel.send(text);
    }
  };
  