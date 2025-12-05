const { EmbedBuilder } = require("discord.js");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

module.exports = {
  name: "ship",
  description: "💞 Veja o quanto duas pessoas combinam!",
  usage: "/ship @usuario1 @usuario2",

  async execute(message, args) {
    if (args.length < 2) return message.reply("❌ Mencione **duas pessoas** para shipar!");

    const user1 = message.mentions.users.first();
    const user2 = message.mentions.users.last();
    if (!user1 || !user2) return message.reply("❌ Usuários inválidos.");
    if (user1.id === user2.id) return message.reply("❌ Você não pode shipar a mesma pessoa consigo mesma!");

    // Compatibilidade fixa (pra não mudar toda vez)
    const seed = (user1.id + user2.id)
      .split("")
      .reduce((acc, val) => acc + val.charCodeAt(0), 0);
    const compatibility = Math.floor((Math.sin(seed) + 1) * 50); // 0–100 fixo

    // Emoções visuais
    let heartEmoji, heartColor;
    if (compatibility <= 40) {
      heartEmoji = "💔"; // Triste
      heartColor = "#7a1f3d";
    } else if (compatibility <= 70) {
      heartEmoji = "❤️‍🩹"; // Tentando dar certo
      heartColor = "#ff6f61";
    } else {
      heartEmoji = "💖"; // Brilhante
      heartColor = "#ff66cc";
    }

    // Canvas setup
    const width = 600;
    const height = 280;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    // Fundo dinâmico
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    if (compatibility <= 40) {
      gradient.addColorStop(0, "#1a0f13");
      gradient.addColorStop(1, "#3a1b1f");
    } else if (compatibility <= 70) {
      gradient.addColorStop(0, "#1a1424");
      gradient.addColorStop(1, "#3b2358");
    } else {
      gradient.addColorStop(0, "#0e1528");
      gradient.addColorStop(1, "#301b4b");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Efeito de partículas
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 3;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 105, 180, ${Math.random() * 0.4})`;
      ctx.fill();
    }

    // Avatares
    const avatar1 = await loadImage(user1.displayAvatarURL({ format: "png", size: 256 }));
    const avatar2 = await loadImage(user2.displayAvatarURL({ format: "png", size: 256 }));

    function drawCircular(img, x, y, size) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, x, y, size, size);
      ctx.restore();

      // Borda iluminada
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2 + 3, 0, Math.PI * 2);
      ctx.strokeStyle = heartColor;
      ctx.lineWidth = 3;
      ctx.shadowColor = heartColor;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    drawCircular(avatar1, 50, 60, 110);
    drawCircular(avatar2, 440, 60, 110);

    // Coração central com sombra
    ctx.font = `70px "Segoe UI Emoji"`;
    ctx.textAlign = "center";
    ctx.shadowColor = heartColor;
    ctx.shadowBlur = 25;
    ctx.fillStyle = heartColor;
    ctx.fillText(heartEmoji, width / 2, 130);
    ctx.shadowBlur = 0;

    // Barra de compatibilidade
    const barX = 80;
    const barY = 210;
    const barWidth = 440;
    const barHeight = 25;

    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const barGradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
    barGradient.addColorStop(0, "#ff66cc");
    barGradient.addColorStop(1, "#ffcc66");
    ctx.fillStyle = barGradient;
    ctx.fillRect(barX, barY, (compatibility / 100) * barWidth, barHeight);

    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    ctx.font = "22px Poppins";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(`${compatibility}%`, width / 2, barY + 22);

    ctx.font = "20px Poppins";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(`${user1.username} ❤️ ${user2.username}`, width / 2, 185);

    const buffer = await canvas.encode("png");

    // Frases divertidas
    const frases = {
      low: "💔 Quase zero química... talvez em outro universo.",
      mid: "❤️‍🩹 Tentando dar certo! Há esperança no ar!",
      high: "💖 Feitos um pro outro, o cosmos aprovou!",
    };

    const frase =
      compatibility <= 40
        ? frases.low
        : compatibility <= 70
        ? frases.mid
        : frases.high;

    const mixName =
      user1.username.slice(0, 3) + user2.username.slice(0, 3);

    const embed = new EmbedBuilder()
      .setColor(0xff66cc)
      .setTitle(`💞 ${user1.username} ❤️ ${user2.username}`)
      .setDescription(`✨ ${frase}\n**Ship Name:** \`${mixName}\`\nCompatibilidade: **${compatibility}%**`)
      .setImage("attachment://ship.png")
      .setFooter({
        text: `Pedido por ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL(),
      });

    await message.channel.send({
      embeds: [embed],
      files: [{ attachment: buffer, name: "ship.png" }],
    });
  },
};
