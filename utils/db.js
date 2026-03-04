const Database = require("better-sqlite3");
const db = new Database("./data/usuarios.db");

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

module.exports = db;
