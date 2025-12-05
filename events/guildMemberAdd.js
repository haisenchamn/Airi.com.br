const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "banned.json");

function loadList() {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return { ids: [] };
  }
}

module.exports = {
  name: "guildMemberAdd",
  async execute(member) {
    const list = loadList();

    // ✅ Ban por blacklist (usuários banidos permanentemente)
    if (list.ids.includes(member.user.id)) {
      try {
        await member.ban({ reason: "ID na blacklist - ban permanente automático" });
        console.log(`🚫 Ban automático: ${member.user.tag} (${member.user.id}) — estava na blacklist.`);
      } catch (err) {
        console.error("❌ Falha ao banir membro da blacklist:", err);
      }
      return;
    }

    // ✅ Ban automático para contas muito novas
    const maxAccountAgeDays = 7; // Altere conforme desejar
    const accountAgeMs = Date.now() - member.user.createdTimestamp;
    const accountAgeDays = accountAgeMs / (1000 * 60 * 60 * 24);

    if (accountAgeDays < maxAccountAgeDays) {
      try {
        await member.ban({ reason: `Conta muito nova (${accountAgeDays.toFixed(1)} dias de criação)` });
        console.log(`⚠️ Ban automático (conta nova): ${member.user.tag} — ${accountAgeDays.toFixed(1)} dias.`);
      } catch (err) {
        console.error("❌ Falha ao banir conta nova:", err);
      }
    }
  },
};
