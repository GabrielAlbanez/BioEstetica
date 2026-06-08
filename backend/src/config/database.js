const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

let db;

function createDataFolder(dbPath) {
  const folder = path.dirname(dbPath);
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
}

function openDatabase(filePath) {
  return new Promise((resolve, reject) => {
    const database = new sqlite3.Database(filePath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
      if (err) return reject(err);
      resolve(database);
    });
  });
}

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

async function connectDatabase() {
  const filePath = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'database.sqlite');
  createDataFolder(filePath);

  db = await openDatabase(filePath);

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      avatarUrl TEXT DEFAULT '',
      refreshTokens TEXT DEFAULT '[]',
      resetPasswordToken TEXT DEFAULT '',
      resetPasswordExpires INTEGER,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    )
  `;

  await run(db, createTableSql);

  const createServicesSql = `
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      duration TEXT NOT NULL,
      description TEXT NOT NULL,
      emoji TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    )
  `;

  const createAppointmentsSql = `
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      serviceId INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmado',
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (serviceId) REFERENCES services(id)
    )
  `;

  await run(db, createServicesSql);
  await run(db, createAppointmentsSql);

  const { DEFAULT_SERVICES } = require('./seed');
  const { seedServices } = require('../models/Service');
  await seedServices(DEFAULT_SERVICES);

  logger.info(`Conectado ao banco SQLite em ${filePath}`);
}

function getDb() {
  if (!db) throw new Error('Banco de dados ainda não inicializado.');
  return db;
}

module.exports = { connectDatabase, getDb };
