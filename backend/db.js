const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "Jagmeet080703@",
  database: "parking_db"
});

module.exports = db.promise();