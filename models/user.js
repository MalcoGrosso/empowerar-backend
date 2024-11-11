const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: false, 
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dni: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: false, // Asegura que el DNI sea único en la base de datos
    },
    direccion: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    estado: {  
      type: DataTypes.BOOLEAN,
      defaultValue: true,  
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('administrador', 'electricista', 'usuario'),  // Define los roles posibles
      defaultValue: 'administrador',  // El rol por defecto será 'administrador'
    }
  }, {
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

  // Método de instancia para verificar la contraseña
  User.prototype.checkPassword = async function(password) {
    return bcrypt.compare(password, this.password);
  };

  // Asociación con la tabla usuariosProyectos
  User.associate = (models) => {
    User.hasOne(models.usuariosProyectos, {
      foreignKey: 'userId',
      as: 'proyectoPago' // Alias para la relación en caso de acceso a los datos relacionados
    });
  };

  // Asociación con la tabla electricistasProyectos
  User.hasMany(sequelize.models.electricistasProyectos, {  // Relación 'hasMany' para indicar que un electricista puede tener muchos proyectos
    foreignKey: 'electricistaId',
    as: 'proyectos',  // Alias para referirse a esta relación
  });


  return User;
};