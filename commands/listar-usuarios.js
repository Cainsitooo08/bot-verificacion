const { SlashCommandBuilder } = require("discord.js");
const db = require("../utils/db");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("listar-usuarios")
        .setDescription("Lista todos los usuarios verificados.")
        .setDefaultMemberPermissions(8),

    async execute(interaction) {
        const rows = db.prepare("SELECT id, nombre_personaje FROM usuarios").all();

        if (rows.length === 0)
            return interaction.reply("No hay usuarios registrados.");

        const lista = rows.map(r => `<@${r.id}> — ${r.nombre_personaje}`).join("\n");

        await interaction.reply(lista);
    }
};
