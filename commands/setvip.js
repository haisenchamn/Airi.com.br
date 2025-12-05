const fs = require("fs");
const path = require("path");

const vipPath = path.join(__dirname, "../vipuser.json");

function loadVIPs() {
  if (!fs.existsSync(vipPath)) return { vipUsers: {} };
  return JSON.parse(fs.readFileSync(vipPath, "utf8"));
}

function saveVIPs(data) {
  fs.writeFileSync(vipPath, JSON.stringify(data, null, 2), "utf8");
}

module.exports = {
  name: "setvip",
  description: "Define um usuário como VIP nível 2",

  async execute(message, args) {
    if (!message.member.permissions.has("Administrator")) {
      return message.reply("🚫 Você precisa ser **Administrador** para usar este comando.");
    }

    const target =
      message.mentions.users.first() || message.client.users.cache.get(args[0]);

    if (!target) return message.reply("❌ Você precisa mencionar um usuário ou fornecer o ID.");

    const vipData = loadVIPs();

    // cria estrutura se não existir
    if (!vipData.vipUsers[target.id]) {
      vipData.vipUsers[target.id] = {
        nivel: 2,
        cargoId: null,
        ownerCargoId: null,
        userCargoId: null
      };
    } else {
      vipData.vipUsers[target.id].nivel = 2;
    }

    saveVIPs(vipData);

    return message.reply(
      `✅ O usuário **${target.tag}** agora é **VIP nível 2**!`
    );
  }
};
