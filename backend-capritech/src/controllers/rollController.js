const roll = require('../models/rollModel');

const getAllRoles = async (req, res) => {
    try {
        const roles = await roll.findAll({
            attributes: ['id_roll', 'name', 'description'] 
        });
        
        return res.status(200).json({
            success: true,
            data: roles,
            error: null
        });
    } catch (error) {
        console.error("Error al obtener roles:", error);
        return res.status(500).json({
            success: false,
            message: "Error al obtener roles",
            data: null,
            error: error.message
        });
    }
};

module.exports = {
    getAllRoles
};