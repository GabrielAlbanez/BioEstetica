function info(message) {
  console.log(`[INFO] ${message}`);
}

function error(message, err) {
  console.error(`[ERROR] ${message}`, err || '');
}

module.exports = { info, error };
