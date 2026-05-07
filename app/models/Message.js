export default (sequelize, Sequelize) => {
  const Message = sequelize.define("Message", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    text: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    sender: {
      type: Sequelize.ENUM("client", "admin"),
      allowNull: false
    },
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: "Users",
        key: "id"
      }
    }
  }, {
    tableName: "Messages",
    timestamps: true
  });

  return Message;
};
