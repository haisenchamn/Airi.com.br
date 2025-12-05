const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
    name: "unmute",
    description: "Remove o mute (timeout) de um usuário.",
    
    async execute(client, message, args) {

        // Verificar permissão
        if (!message.member.permissions.has(PermissionsBitField.Flags.MuteMembers)) {
            return message.reply("🚫 Você não tem permissão para desmutar membros.");
        }

        const user = message.mentions.members.first() 
                  || message.guild.members.cache.get(args[0]);
        
        if (!user) {
            return message.reply("❌ Você precisa mencionar alguém ou colocar o ID.\nEx: `-unmute @User`");
        }

        // Verificar se realmente está mutado
        if (!user.isCommunicationDisabled()) {
            return message.reply("⚠️ Esse usuário não está mutado!");
        }

        try {
            await user.timeout(null); // remove timeout

            const embed = new EmbedBuilder()
                .setTitle("🔊 Usuário Desmutado")
                .setColor("#4caf50")
                .setDescription(`O usuário **${user.user.tag}** foi desmutado com sucesso!`)
                .setTimestamp();

            message.reply({ embeds: [embed] });

        } catch (err) {
            console.error(err);
            message.reply("⚠️ Ocorreu um erro ao tentar remover o mute.");
        }
    }
};
