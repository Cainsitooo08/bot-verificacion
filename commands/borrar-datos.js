const { SlashCommandBuilder } = require("discord.js");
const db = require("../utils/db");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("borrar-datos")
        .setDescription("Elimina tu ficha de personaje."),

    async execute(interaction) {
        db.prepare("DELETE FROM usuarios WHERE id = ?").run(interaction.user.id);

        await interaction.reply({
            content: "Tus datos han sido eliminados.",
            ephemeral: true
        });
    }
};
