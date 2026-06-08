const { getDb } = require('../config/database');

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    nome: row.name,
    categoria: row.category,
    preco: row.price,
    duracao: row.duration,
    descricao: row.description,
    emoji: row.emoji,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

function queryAll(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows.map(mapRow));
    });
  });
}

function queryOne(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(mapRow(row));
    });
  });
}

function run(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

async function findAllServices() {
  return queryAll('SELECT * FROM services ORDER BY id ASC');
}

async function findServiceById(id) {
  return queryOne('SELECT * FROM services WHERE id = ?', [id]);
}

async function countServices() {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) AS total FROM services', [], (err, row) => {
      if (err) return reject(err);
      resolve(row?.total ?? 0);
    });
  });
}

async function seedServices(defaultServices) {
  const total = await countServices();
  if (total > 0) return;

  const now = Date.now();
  for (const service of defaultServices) {
    await run(
      `INSERT INTO services (name, category, price, duration, description, emoji, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        service.name,
        service.category,
        service.price,
        service.duration,
        service.description,
        service.emoji,
        now,
        now,
      ]
    );
  }
}

module.exports = {
  findAllServices,
  findServiceById,
  seedServices,
};
