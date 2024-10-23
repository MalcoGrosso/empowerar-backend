const crypto = require('crypto');

// Generar una clave de 32 bytes
const encryptionKey = crypto.randomBytes(32).toString('hex');
console.log('Clave de encriptación generada:', encryptionKey);
