const { SlashCommandBuilder } = require("discord.js");
const db = require("../utils/db");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ver-datos")
        .setDescription("Muestra tu ficha de personaje."),

    async execute(interaction) {
        const user = db.prepare("SELECT * FROM usuarios WHERE id = ?").get(interaction.user.id);

        if (!user)
            return interaction.reply({ content: "No tienes datos registrados.", ephemeral: true });

        await interaction.reply({
            content:
                `**Raza:** ${user.raza}\n` +
                `**Trabajo:** ${user.trabajo}\n` +
                `**Clase:** ${user.clase}\n` +
                `**Nombre:** ${user.nombre_personaje}\n` +
                `**Minecraft:** ${user.minecraft}\n` +
                `**Historia:**\n${user.historia}`,
            ephemeral: true
        });
    }
};
