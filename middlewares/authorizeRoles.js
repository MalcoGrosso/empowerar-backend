// Middleware de autorización de roles
function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
      const { role } = req.user;  // Extraemos el rol del usuario autenticado
  
      if (!allowedRoles.includes(role)) {
        return res.status(403).json({ error: 'No tienes permiso para acceder a esta ruta' });
      }
  
      next();
    };
  }

  module.exports = authorizeRoles;