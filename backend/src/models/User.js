const { getDb } = require('../config/database');

function getDbInstance() {
  return getDb();
}

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    password: row.password,
    avatarUrl: row.avatarUrl,
    refreshTokens: JSON.parse(row.refreshTokens || '[]'),
    resetPasswordToken: row.resetPasswordToken,
    resetPasswordExpires: row.resetPasswordExpires ? new Date(row.resetPasswordExpires) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

function queryOne(sql, params = []) {
  const db = getDbInstance();
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(mapRow(row));
    });
  });
}

function queryAll(sql, params = []) {
  const db = getDbInstance();
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows.map(mapRow));
    });
  });
}

function run(sql, params = []) {
  const db = getDbInstance();
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

async function createUser({ name, email, password, avatarUrl }) {
  const createdAt = Date.now();
  const updatedAt = createdAt;
  const refreshTokens = JSON.stringify([]);
  const result = await run(
    `INSERT INTO users (name, email, password, avatarUrl, refreshTokens, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, password, avatarUrl || '', refreshTokens, createdAt, updatedAt]
  );

  return findUserById(result.lastID);
}

async function findUserByEmail(email) {
  return queryOne('SELECT * FROM users WHERE email = ?', [email]);
}

async function findUserById(id) {
  return queryOne('SELECT * FROM users WHERE id = ?', [id]);
}

async function findUserByRefreshToken(refreshToken) {
  const users = await queryAll('SELECT * FROM users');
  return users.find((user) => user.refreshTokens.includes(refreshToken)) || null;
}

async function addRefreshToken(userId, token) {
  const user = await findUserById(userId);
  const refreshTokens = [...user.refreshTokens, token];
  await run('UPDATE users SET refreshTokens = ?, updatedAt = ? WHERE id = ?', [JSON.stringify(refreshTokens), Date.now(), userId]);
  return findUserById(userId);
}

async function removeRefreshToken(userId, token) {
  const user = await findUserById(userId);
  const refreshTokens = user.refreshTokens.filter((item) => item !== token);
  await run('UPDATE users SET refreshTokens = ?, updatedAt = ? WHERE id = ?', [JSON.stringify(refreshTokens), Date.now(), userId]);
  return findUserById(userId);
}

async function updateProfile(userId, { name, email, avatarUrl }) {
  const user = await findUserById(userId);
  const updatedAt = Date.now();
  const newAvatar = avatarUrl !== undefined ? avatarUrl : user.avatarUrl;
  await run(
    'UPDATE users SET name = ?, email = ?, avatarUrl = ?, updatedAt = ? WHERE id = ?',
    [name, email, newAvatar, updatedAt, userId]
  );
  return findUserById(userId);
}

async function updatePassword(userId, password) {
  const updatedAt = Date.now();
  await run('UPDATE users SET password = ?, resetPasswordToken = ?, resetPasswordExpires = ?, updatedAt = ? WHERE id = ?', [password, '', null, updatedAt, userId]);
  return findUserById(userId);
}

async function saveResetPasswordToken(userId, token, expires) {
  const updatedAt = Date.now();
  await run('UPDATE users SET resetPasswordToken = ?, resetPasswordExpires = ?, updatedAt = ? WHERE id = ?', [token, expires.getTime(), updatedAt, userId]);
  return findUserById(userId);
}

async function findUserByResetToken(token) {
  const now = Date.now();
  return queryOne('SELECT * FROM users WHERE resetPasswordToken = ? AND resetPasswordExpires > ?', [token, now]);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  findUserByRefreshToken,
  addRefreshToken,
  removeRefreshToken,
  updateProfile,
  updatePassword,
  saveResetPasswordToken,
  findUserByResetToken,
};
