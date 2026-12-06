require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conexión exitosa a MongoDB Atlas');
    console.log('Base de datos:', mongoose.connection.name);
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

testConnection();