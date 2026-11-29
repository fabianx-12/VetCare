const express = require('express');
const petsRouter = require('./routes/pets');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/pets', petsRouter);

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}/api/pets`);
});
