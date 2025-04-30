const { User } = require('../models');
const jwt = require('jsonwebtoken');
const CryptoJS = require('crypto-js');
require('dotenv').config();

const secret = process.env.PASS_SECRETA;  // Asegúrate de tener una variable de entorno

exports.login = async (req, res) => {
  try {
    const { dni, password } = req.body;
    const user = await User.findOne({ where: { dni } });
    if (!user) {
      return res.status(404).json({ error: 'Error al iniciar sesión. Verifica tus credenciales.' });
    }

    if (user.estado === 0 || user.estado === false) {
      return res.status(403).json({ error: 'Usuario deshabilitado' });
    }

    const validPassword = await user.checkPassword(password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Error al iniciar sesión. Verifica tus credenciales.' });
    }

    // Crear el payload incluyendo el nombre y apellido
    const payload = { 
      id: user.id, 
      dni: user.dni,
      firstName: user.firstName,  // Asegúrate de que esto exista en tu modelo
      lastName: user.lastName,    // Asegúrate de que esto exista en tu modelo
      role: user.role 
    };

    // Generar token JWT incluyendo los nuevos campos
    const token = jwt.sign(payload, secret, { expiresIn: '1h' });

    // Encriptar el token
    const encryptedToken = CryptoJS.AES.encrypt(token, secret).toString();

    res.status(200).json({ token: encryptedToken });  // Devuelve el token encriptado
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

// Función para desencriptar el token
exports.decryptToken = (encryptedToken) => {
  const bytes = CryptoJS.AES.decrypt(encryptedToken, secret);
  const decryptedToken = bytes.toString(CryptoJS.enc.Utf8);
  return decryptedToken;
};