const fs = require("fs");
const path = require("path");
const nodeHtmlToImage = require("node-html-to-image");
const { AttachmentBuilder } = require("discord.js");

const dataPath = path.join(__dirname, "../data/dailyData.json");
const assetsPath = path.join(__dirname, "../assets");

function loadData() {
  if (!fs.existsSync(dataPath)) return {};
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

module.exports = {
  name: "top",
  description: "Veja o ranking global de moon coins",
  async execute(message) {
    const data = loadData();
    let entries = Object.entries(data);
    if (!entries.length) return message.reply("Nenhum dado encontrado.");

    entries.sort(([, a], [, b]) => b.balance - a.balance);
    entries = entries.slice(0, 10);

    const ranking = [];
    for (let i = 0; i < entries.length; i++) {
      const [id, userData] = entries[i];
      const user = await message.client.users.fetch(id).catch(() => ({
        tag: "Desconhecido",
        displayAvatarURL: () => `file://${path.join(assetsPath, "default_avatar.png")}`
      }));
      ranking.push({
        rank: i + 1,
        tag: user.tag,
        balance: userData.balance.toLocaleString(),
        avatar: user.displayAvatarURL({ extension: "png", size: 128 }),
      });
    }

    const html = `
    <html>
      <head>
        <meta charset="utf-8"/>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@700&display=swap');
          html, body { margin:0; padding:0; }
          body {
            width: 1200px;
            height: 700px;
            font-family: 'Roboto', sans-serif;
            background: radial-gradient(circle at top, #0a0a1f, #1b1b3c);
            overflow: hidden;
            position: relative;
          }

          /* Estrelas */
          .stars-bg { position:absolute; width:100%; height:100%; z-index:0; }
          .star { position:absolute; background: white; border-radius:50%; opacity:0.8; }

          /* Lua limpa no topo */
          .moon {
            position: absolute;
            width: 180px;
            height: 180px;
            top: 50px;
            right: 80px;
            border-radius: 50%;
            background: radial-gradient(circle at 30% 30%, #fffde0 0%, #f0e6c2 80%);
            box-shadow: 0 0 50px rgba(255, 235, 150, 0.3);
            z-index: 3;
            overflow: hidden;
          }

          .moon::before {
            content: "";
            position: absolute;
            width: 50%;
            height: 100%;
            top: 0;
            left: 0;
            border-radius: 50%;
            background: rgba(0,0,0,0.25); /* brilho reduzido */
            filter: blur(3px); /* menos borrado */
            z-index: 4;
          }

          /* Morro/planeta estilo Júpiter EMBAIXO */
          .hill {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 620px;
            height: 320px;
            z-index: 2;
            border-top-left-radius: 620px;
            border-top-right-radius: 620px;
            background: linear-gradient(180deg,
              #502046 0%,  
              #a86c3b 25%,  
              #d1b38a 40%,  
              #502046 60%,  
              #a86c3b 75%,  
              #502046 100%
            );
            overflow: hidden;
          }

          .hill::after {
            content: "";
            position: absolute;
            left: -10%;
            top: 15%;
            width: 130%;
            height: 60%;
            background: repeating-linear-gradient(0deg,
              rgba(255,180,120,0.08) 0px, rgba(255,180,120,0.08) 6px,
              rgba(200,150,100,0.05) 6px, rgba(200,150,100,0.05) 12px
            );
            mix-blend-mode: overlay;
            transform: rotate(-8deg);
            opacity: 0.9;
            z-index: 3;
          }

          .title {
            text-align: center;
            font-size: 56px;
            font-weight: 700;
            color: #ffffff;
            margin-top: 56px;
            position: relative;
            z-index: 6;
          }

.list {
  margin-top: 40px;
  padding: 0 100px 20px 100px; /* adiciona padding-bottom */
  position: relative;
  z-index: 6;
  max-height: 420px; /* opcional: pode aumentar para 430px se precisar */
  overflow: hidden;
}


          .entry {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            background: rgba(20,8,40,0.78);
            border-radius: 20px;
            padding: 12px 22px;
            margin-bottom: 14px;
            border: 1px solid rgba(255,255,255,0.03);
            overflow: hidden;
          }

          .avatar {
            width: 66px;
            height: 66px;
            border-radius: 50%;
            overflow: hidden;
            border: 3px solid rgba(255,215,0,0.98);
            margin-right: 18px;
            flex-shrink: 0;
            background: #111;
          }
          .avatar img { width: 100%; height: 100%; object-fit:cover; }

          .rank {
            font-size: 28px;
            font-weight: 700;
            color: #ffffff;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: calc(100% - 90px);
          }

          .canvas-wrap { position:relative; width:1200px; height:700px; }
        </style>
      </head>
      <body>
        <div class="canvas-wrap">
          <div class="stars-bg">
            ${Array.from({length: 150}).map(_ => {
              const top = Math.floor(Math.random()*700);
              const left = Math.floor(Math.random()*1200);
              const size = (Math.random()*2 + 1).toFixed(2);
              const op = (0.25 + Math.random()*0.75).toFixed(2);
              return `<div class="star" style="top:${top}px; left:${left}px; width:${size}px; height:${size}px; opacity:${op};"></div>`;
            }).join("")}
          </div>

          <!-- Morro/planeta Júpiter EMBAIXO -->
          <div class="hill"></div>

          <!-- Lua limpa -->
          <div class="moon"></div>

          <div style="position:absolute; left:0; right:0; top:18px; z-index:6;">
            <div class="title">Rank Moon Coins</div>
            <div class="list" style="margin-top:12px;">
              ${ranking.map(r => `
                <div class="entry">
                  <div class="avatar"><img src="${r.avatar}" /></div>
                  <div class="rank">#${r.rank} ${r.tag} - 💫 ${r.balance}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </body>
    </html>
    `;

    const image = await nodeHtmlToImage({
      html,
      type: 'png',
      quality: 100,
      puppeteerArgs: { args: ['--no-sandbox','--disable-setuid-sandbox'] }
    });

    const attachment = new AttachmentBuilder(image, { name: "top.png" });
    message.reply({ files: [attachment] });
  }
};
