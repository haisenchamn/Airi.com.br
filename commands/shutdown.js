const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: "off",
    description: "Desliga o bot (apenas para o criador).",
    async execute(message) {
        const OWNER_ID = "1426008500693237790"; // <-- coloque seu ID do Discord aqui

        // Apenas o criador pode usar
        if (message.author.id !== OWNER_ID) return;

        // Deleta a mensagem do comando no servidor
        await message.delete().catch(() => {});

        // Tenta enviar DM para o criador
        try {
            const dmEmbed = new EmbedBuilder()
                .setTitle("⚠️ Bot sendo desligado")
                .setDescription(`O bot foi desligado pelo criador: ${message.author.tag}`)
                .setColor(0xFFA500)
                .setTimestamp();

            await message.author.send({ embeds: [dmEmbed] });
            console.log("DM enviada com sucesso ao criador.");
        } catch (err) {
            console.log("Não foi possível enviar DM para o criador. Talvez esteja com as DMs desativadas.");
        }

        console.log(`Bot desligado pelo criador: ${message.author.tag}`);

        // Desliga o bot após um curto delay de 500ms para garantir que a DM seja enviada
        setTimeout(() => {
            process.exit();
        }, 500);
    }
};
