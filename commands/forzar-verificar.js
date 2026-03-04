const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("forzar-verificar")
        .setDescription("Verifica manualmente a un usuario.")
        .addUserOption(opt =>
            opt.setName("usuario")
                .setDescription("Usuario a verificar")
                .setRequired(true)
        )
        .setDefaultMemberPermissions(8),

    async execute(interaction) {
        const user = interaction.options.getMember("usuario");

        const rolVerificado = interaction.guild.roles.cache.find(r => r.name === "Verificado");
        const rolNoVerificado = interaction.guild.roles.cache.find(r => r.name === "No verificado");

        if (rolVerificado) await user.roles.add(rolVerificado);
        if (rolNoVerificado) await user.roles.remove(rolNoVerificado);

        await interaction.reply(`Usuario ${user} verificado manualmente.`);
    }
};
