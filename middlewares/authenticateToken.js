const jwt = require('jsonwebtoken');
const CryptoJS = require('crypto-js');
require('dotenv').config();

const secret = process.env.PASS_SECRETA ;  // Asegúrate de tener una variable de entorno

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. No hay token proporcionado.' });
  }

  // Desencriptar el token
  const bytes = CryptoJS.AES.decrypt(token, secret);
  const decryptedToken = bytes.toString(CryptoJS.enc.Utf8);

  if (!decryptedToken) {
    return res.status(403).json({ error: 'Token no válido' });
  }

  // Verificar el token desencriptado
  jwt.verify(decryptedToken, secret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token no válido' });
    }
    req.user = user;  // Añadimos la información del usuario autenticado a la solicitud
    next();
  });
}

module.exports = authenticateToken;