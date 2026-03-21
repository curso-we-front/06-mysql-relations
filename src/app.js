require('dotenv').config();
const express = require('express');

const articlesRouter   = require('./routes/articles');
const categoriesRouter = require('./routes/categories');

const app = express();

app.use(express.json());

app.use('/articles',   articlesRouter);
app.use('/categories', categoriesRouter);

// Arrancar el servidor solo cuando se ejecuta directamente
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
}

module.exports = app;
