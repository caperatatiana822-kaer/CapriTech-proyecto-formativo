const jwt = require('jsonwebtoken');
require('dotenv').config();
const Response = require('../functions/response');
const User = require('../models/userModel');

const JWT_KEY_SECRET = process.env.JWT_KEY_SECRET || "3247890sihsdfg2345sdfg";

const verifyToken = (req, res, next) => {
  const headers = req.headers['authorization'];
  const token = headers && headers.split(' ')[1];

  if (!token) {
    return res.status(401).json(
      new Response(false, "Token no proporcionado", null, ["Debe iniciar sesión para acceder a este recurso"]).json
    );
  }

  jwt.verify(token, JWT_KEY_SECRET, async (err, decodedUser) => {
    if (err) {
      return res.status(403).json(
        new Response(false, "Token no válido o expirado", null, ["Su sesión ha expirado o el token es inválido"]).json
      );
    }

    try {
      const whereClause = { id: decodedUser.userId };
      if (decodedUser.uuid) whereClause.uuid = decodedUser.uuid;

      const dbUser = await User.findOne({
        where: whereClause,
        attributes: ['id', 'uuid', 'active', 'id_roll']
      });

      if (!dbUser || !dbUser.active) {
        return res.status(403).json(
          new Response(false, "Sesión inválida o usuario inactivo", null, ["Su cuenta está inactiva o la sesión ya no es válida"]).json
        );
      }

      req.user = decodedUser;
      next();
    } catch (dbError) {
      console.error("Error verificando sesión:", dbError);
      return res.status(500).json(
        new Response(false, "Error interno de autenticación", null, ["No se pudo verificar la sesión"]).json
      );
    }
  });
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json(
        new Response(false, "Acceso denegado", null, ["No se pudo verificar el rol del usuario"]).json
      );
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json(
        new Response(false, "Permisos insuficientes", null,
          [`El rol '${req.user.roleName || req.user.role}' no tiene permiso para esta acción`]).json
      );
    }
    next();
  };
};

const authorizeSelfOrRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(403).json(
        new Response(false, "Acceso denegado", null, ["No autenticado"]).json
      );
    }

    const requestedUserId = req.params.userId || req.params.id;

    if (requestedUserId && String(req.user.userId) === String(requestedUserId)) {
      return next();
    }
    if (req.user.role && allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json(
      new Response(false, "Permisos insuficientes", null,
        ["No tienes permiso para acceder o modificar la información de otro usuario"]).json
    );
  };
};

module.exports = {
  verifyToken,
  validateToken: verifyToken,   
  authorizeRoles,
  autorizeRoles: authorizeRoles, 
  authorizeSelfOrRoles
};