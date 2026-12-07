require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const routerApi = require('./routers/router');
const errorMiddleware = require('./middlewares/ErrorMiddleware');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
}));

app.use(express.json());
routerApi(app);

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    message: 'API funcionando',
  });
});

app.use(errorMiddleware);

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB');
    console.log(`Base de datos: ${mongoose.connection.name}`);

    const port = process.env.PORT || 5000;

    app.listen(port, () => {
      console.log(`API ejecutándose en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();