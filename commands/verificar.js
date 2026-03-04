const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
    .setName("verificar")
    .setDescription("Inicia el formulario de verificación."),

    async execute(interaction) {

        const razas = [
            "Humano", "Goblin", "Alfiq", "Elfo del Bosque", "Gran Elfo",
            "Hadas", "Elfo Lunar", "Banshee", "Revenant", "Víctima de la peste",
            "Yeti", "Demonio", "Valquíria", "Gorgona", "Arsénido",
            "Ogro", "Enano"
        ];

        const menu = new StringSelectMenuBuilder()
        .setCustomId("seleccionar_raza")
        .setPlaceholder("Selecciona tu raza")
        .addOptions(razas.map(r => ({ label: r, value: r })));

        await interaction.reply({
            content: "Selecciona tu **raza**:",
            components: [new ActionRowBuilder().addComponents(menu)],
                                ephemeral: true
        });
    }
};
