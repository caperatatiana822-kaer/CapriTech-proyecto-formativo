const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles, authorizeSelfOrRoles } = require('../middlewares/authMiddleware');
const ValidateToken = verifyToken;

const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');


/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Gestión de usuarios
 */


/**
 * @swagger
 * /api/user/usersAll:
 *   get:
 *     summary: Obtener todos los usuarios
 *     description: Devuelve una lista de todos los usuarios registrados en el sistema
 *     tags:
 *       - Usuarios
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida correctamente
 */
router.get('/', ValidateToken, authorizeRoles("admin"), getAllUsers);


/**
 * @swagger
 * /api/user/users/{id}:
 *   get:
 *     summary: Obtener un usuario por ID
 *     tags:
 *       - Usuarios
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Usuario obtenido correctamente
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/:userId', ValidateToken, authorizeSelfOrRoles("admin"), getUserById);

/**
 * @swagger
 * /api/user/users:
 *   post:
 *     summary: Crear usuario
 *     tags:
 *       - Usuarios
 *     responses:
 *       201:
 *         description: Usuario creado correctamente
 */
router.post('/', ValidateToken, authorizeRoles("admin"), createUser);

/**
 * @swagger
 * /api/user/users/{id}:
 *   put:
 *     summary: Actualizar usuario
 *     tags:
 *       - Usuarios
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usuario actualizado correctamente
 */
router.put('/:userId', ValidateToken, authorizeSelfOrRoles("admin"), updateUser);


/**
 * @swagger
 * /api/user/users/{id}:
 *   delete:
 *     summary: Eliminar usuario
 *     tags:
 *       - Usuarios
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del usuario
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usuario eliminado correctamente
 */
router.delete('/:id', ValidateToken, authorizeRoles("admin"), deleteUser);

module.exports = router;
 