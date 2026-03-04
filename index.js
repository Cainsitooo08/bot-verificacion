require("dotenv").config();
const {
    Client,
    GatewayIntentBits,
    Collection,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

// Inicializar base de datos
const db = new Database("./data/usuarios.db");

// Crear tabla si no existe
db.prepare(`
CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY,
    raza TEXT,
    trabajo TEXT,
    clase TEXT,
    nombre_personaje TEXT,
    minecraft TEXT,
    historia TEXT
)
`).run();

// Crear cliente de Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages
    ]
});

// Colección de comandos
client.commands = new Collection();

// Cargar comandos desde /commands
const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    client.commands.set(command.data.name, command);
}

// Evento cuando el bot está listo
client.once("ready", () => {
    console.log(`Bot iniciado como ${client.user.tag}`);
});

// Evento de interacción (comandos, selects, modals)
client.on("interactionCreate", async interaction => {

    // Ejecutar comandos tipo slash
    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction, db);
        } catch (error) {
            console.error(error);
            await interaction.reply({
                content: "Hubo un error ejecutando este comando.",
                ephemeral: true
            });
        }
    }

    // Manejar menús desplegables
    if (interaction.isStringSelectMenu()) {

        // -------------------------
        // SELECCIÓN DE RAZA
        // -------------------------
        if (interaction.customId === "seleccionar_raza") {

            const razaElegida = interaction.values[0];

            // Guardar raza en la base de datos
            db.prepare(`
            INSERT OR REPLACE INTO usuarios (id, raza)
            VALUES (?, ?)
            `).run(interaction.user.id, razaElegida);

            // Asignar rol de raza
            const rol = interaction.guild.roles.cache.find(r => r.name === razaElegida);
            if (rol) {
                await interaction.member.roles.add(rol);
            }

            // Menú de trabajos
            const trabajos = [
                "Constructor",
                "Inútil",
                "Explorador",
                "Clérigo",
                "Mercader",
                "Metalúrgico",
                "Agricultor",
                "Granjero",
                "Cocinero"
            ];

            const menuTrabajos = new StringSelectMenuBuilder()
            .setCustomId("seleccionar_trabajo")
            .setPlaceholder("Selecciona tu trabajo")
            .addOptions(
                trabajos.map(t => ({
                    label: t,
                    value: t
                }))
            );

            const row = new ActionRowBuilder().addComponents(menuTrabajos);

            await interaction.update({
                content: `Has elegido la raza **${razaElegida}**.\nAhora selecciona tu **trabajo**:`,
                components: [row]
            });
        }

        // -------------------------
        // SELECCIÓN DE TRABAJO
        // -------------------------
        if (interaction.customId === "seleccionar_trabajo") {

            const trabajoElegido = interaction.values[0];

            // Guardar trabajo en la base de datos
            db.prepare(`
            UPDATE usuarios
            SET trabajo = ?
            WHERE id = ?
            `).run(trabajoElegido, interaction.user.id);

            // Asignar rol de trabajo
            const rolTrabajo = interaction.guild.roles.cache.find(r => r.name === trabajoElegido);
            if (rolTrabajo) {
                await interaction.member.roles.add(rolTrabajo);
            }

            // Menú de clases
            const clases = [
                "Cazador",
          "Guarda Bosques",
          "Curador",
          "Mago del Ender",
          "Mago Eléctrico",
          "Mago de Sangre",
          "Mago Helado",
          "Mago invocador",
          "Mago de fuego",
          "Gran Mago",
          "Gran Mago Oscuro",
          "Guerrero Bendito",
          "Hiedra Venenosa",
          "Rogue",
          "Tanque"
            ];

            const menuClases = new StringSelectMenuBuilder()
            .setCustomId("seleccionar_clase")
            .setPlaceholder("Selecciona tu clase")
            .addOptions(
                clases.map(c => ({
                    label: c,
                    value: c
                }))
            );

            const row = new ActionRowBuilder().addComponents(menuClases);

            await interaction.update({
                content: `Has elegido el trabajo **${trabajoElegido}**.\nAhora selecciona tu **clase**:`,
                components: [row]
            });
        }

        // -------------------------
        // SELECCIÓN DE CLASE
        // -------------------------
        if (interaction.customId === "seleccionar_clase") {

            const claseElegida = interaction.values[0];

            // Guardar clase
            db.prepare(`
            UPDATE usuarios
            SET clase = ?
            WHERE id = ?
            `).run(claseElegida, interaction.user.id);

            // Asignar rol de clase
            const rolClase = interaction.guild.roles.cache.find(r => r.name === claseElegida);
            if (rolClase) {
                await interaction.member.roles.add(rolClase);
            }

            // Mostrar modal para nombre del personaje
            const modal = new ModalBuilder()
            .setCustomId("modal_nombre")
            .setTitle("Nombre del personaje");

            const nombreInput = new TextInputBuilder()
            .setCustomId("nombre_personaje")
            .setLabel("Escribe el nombre de tu personaje. Ten en cuenta que se te llamará así en rol. (no puedes añadir caracteres especiales, números y el nombre tiene que ser pronunciable)")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

            const row = new ActionRowBuilder().addComponents(nombreInput);
            modal.addComponents(row);

            await interaction.showModal(modal);
        }
    }

    // -------------------------
    // MANEJAR MODALES
    // -------------------------
    if (interaction.isModalSubmit()) {

        // NOMBRE DEL PERSONAJE
        if (interaction.customId === "modal_nombre") {

            const nombre = interaction.fields.getTextInputValue("nombre_personaje");

            db.prepare(`
            UPDATE usuarios
            SET nombre_personaje = ?
            WHERE id = ?
            `).run(nombre, interaction.user.id);

            // Modal para usuario de Minecraft
            const modal = new ModalBuilder()
            .setCustomId("modal_minecraft")
            .setTitle("Usuario de Minecraft");

            const mcInput = new TextInputBuilder()
            .setCustomId("minecraft_user")
            .setLabel("Escribe tu USUARIO de Minecraft exacto")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

            const row = new ActionRowBuilder().addComponents(mcInput);
            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        // USUARIO DE MINECRAFT
        if (interaction.customId === "modal_minecraft") {

            const minecraft = interaction.fields.getTextInputValue("minecraft_user");

            db.prepare(`
            UPDATE usuarios
            SET minecraft = ?
            WHERE id = ?
            `).run(minecraft, interaction.user.id);

            // Modal para historia
            const modal = new ModalBuilder()
            .setCustomId("modal_historia")
            .setTitle("Historia del personaje");

            const historiaInput = new TextInputBuilder()
            .setCustomId("historia_personaje")
            .setLabel("Escribe un poco sobre tu personaje. Puede ser un poco de su origen, un pequeño prólogo, algunos detalles, el primer capítulo de tu historia, tu cartilla de personaje... lo que sea, siempre que sea en rol.")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

            const row = new ActionRowBuilder().addComponents(historiaInput);
            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        // HISTORIA FINAL
        if (interaction.customId === "modal_historia") {

            const historia = interaction.fields.getTextInputValue("historia_personaje");

            db.prepare(`
            UPDATE usuarios
            SET historia = ?
            WHERE id = ?
            `).run(historia, interaction.user.id);

            // Asignar rol Verificado
            const rolVerificado = interaction.guild.roles.cache.find(r => r.name === "Verificado");
            if (rolVerificado) {
                await interaction.member.roles.add(rolVerificado);
            }

            // Quitar rol No verificado
            const rolNoVerificado = interaction.guild.roles.cache.find(r => r.name === "No verificado");
            if (rolNoVerificado) {
                await interaction.member.roles.remove(rolNoVerificado);
            }

            await interaction.reply({
                content: "¡Formulario completado! Ya estás verificado.",
                ephemeral: true
            });
        }
    }
});

// Iniciar sesión
client.login(process.env.TOKEN);
