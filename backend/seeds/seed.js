require('dotenv').config();


const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // usa la misma librería que AuthServices (bcrypt o bcryptjs)
const User = require('../models/User');
const Account = require('../models/Account');
const SavingsGoal = require('../models/SavingsGoal');
const Transaction = require('../models/Transaction');

// Fecha relativa: hace `m` meses, día `day`
const d = (m, day) => {
  const x = new Date();
  x.setUTCMonth(x.getUTCMonth() - m, day);
  x.setUTCHours(12, 0, 0, 0);
  return x;
};

// [type, cuenta, meta, monto, categoría, descripción, mesesAtrás, día]
const MOVEMENTS = [
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 5, 1],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 5, 3],
  ['expense', 'efectivo', null, 450, 'alimentación', 'Mercado', 5, 8],
  ['saving', 'debito', 'laptop', 2000, 'ahorro', 'Aportación laptop', 5, 16],
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 4, 1],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 4, 3],
  ['expense', 'credito', null, 899, 'entretenimiento', 'Suscripciones', 4, 10],
  ['saving', 'debito', 'bici', 1800, 'ahorro', 'Aportación bicicleta', 4, 17],
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 3, 1],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 3, 3],
  ['expense', 'efectivo', null, 380, 'transporte', 'Gasolina', 3, 9],
  ['expense', 'debito', null, 600, 'salud', 'Consulta médica', 3, 14],
  ['saving', 'ahorro', 'viaje', 2500, 'ahorro', 'Aportación viaje', 3, 18],
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 2, 1],
  ['income', 'efectivo', null, 1200, 'otros', 'Venta de artículos', 2, 6],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 2, 3],
  ['expense', 'credito', null, 1500, 'educación', 'Curso en línea', 2, 12],
  ['saving', 'debito', 'bici', 1800, 'ahorro', 'Aportación bicicleta', 2, 17],
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 1, 1],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 1, 3],
  ['expense', 'efectivo', null, 520, 'alimentación', 'Despensa', 1, 11],
  ['saving', 'debito', 'laptop', 3000, 'ahorro', 'Aportación laptop', 1, 16],
  ['income', 'debito', null, 15000, 'salario', 'Quincena', 0, 1],
  ['expense', 'debito', null, 3500, 'vivienda', 'Renta', 0, 3],
  ['expense', 'efectivo', null, 300, 'transporte', 'Transporte', 0, 5],
  ['saving', 'ahorro', 'viaje', 1500, 'ahorro', 'Aportación viaje', 0, 7],
  // Usuario 2
  ['income', 'luisDebito', null, 9000, 'salario', 'Quincena', 1, 1],
  ['expense', 'luisDebito', null, 1200, 'alimentación', 'Supermercado', 1, 9],
  ['saving', 'luisDebito', 'luisMeta', 1000, 'ahorro', 'Aportación', 0, 4],
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Conectado a:', mongoose.connection.name);

  await Promise.all([
    Transaction.deleteMany({}),
    SavingsGoal.deleteMany({}),
    Account.deleteMany({}),
    User.deleteMany({}),
  ]);

  const password = await bcrypt.hash('Password123', 10);
  const [ana, luis] = await User.create([
    { name: 'Ana Pérez', email: 'ana@example.com', password },
    { name: 'Luis Gómez', email: 'luis@example.com', password },
  ]);

  const acc = {};
  const accountDefs = [
    ['efectivo', ana, 'Efectivo', 'efectivo', 1500],
    ['debito', ana, 'Cuenta de nómina', 'débito', 6000],
    ['ahorro', ana, 'Cuenta de ahorro', 'ahorro', 5000],
    ['credito', ana, 'Tarjeta de crédito', 'crédito', 8000],
    ['luisDebito', luis, 'Cuenta principal', 'débito', 4000],
  ];
  for (const [key, user, name, type, balance] of accountDefs) {
    acc[key] = await Account.create({ user: user._id, name, type, balance });
  }

  const goal = {};
  const goalDefs = [
    ['laptop', ana, 'Comprar laptop', 18000, 6, 'active'],
    ['viaje', ana, 'Viaje a la playa', 12000, 8, 'active'],
    ['bici', ana, 'Bicicleta', 3000, 1, 'completed'], // 3600 aportados = 120 %
    ['luisMeta', luis, 'Fondo de emergencia', 10000, 12, 'active'],
  ];
  for (const [key, user, name, targetAmount, months, status] of goalDefs) {
    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + months);
    goal[key] = await SavingsGoal.create({ user: user._id, name, targetAmount, deadline, status });
  }

  // Orden cronológico para que el saldo nunca quede negativo
  const ordered = [...MOVEMENTS].sort((a, b) => b[6] - a[6] || a[7] - b[7]);
  const balances = Object.fromEntries(Object.entries(acc).map(([k, a]) => [k, a.balance]));

  for (const [type, accKey, goalKey, amount, category, description, m, day] of ordered) {
    balances[accKey] += type === 'income' ? amount : -amount;
    if (balances[accKey] < 0) throw new Error(`Saldo negativo en ${accKey}: ajusta el seed`);
    await Transaction.create({
      user: acc[accKey].user,
      account: acc[accKey]._id,
      goal: goalKey ? goal[goalKey]._id : null,
      type, amount, category, description,
      date: d(m, day),
    });
  }

  for (const [key, a] of Object.entries(acc)) {
    await Account.updateOne({ _id: a._id }, { balance: balances[key] });
  }

  console.log(`Seed completado: 2 usuarios, ${accountDefs.length} cuentas, ${goalDefs.length} metas, ${MOVEMENTS.length} movimientos`);
}

seed()
  .catch((err) => {
    console.error('Error en el seed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());