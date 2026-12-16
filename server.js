const path = require('path');
const express = require('express');
const app = express();
const PORT = 3000;

// Servir tot el directori actual com a estàtic
app.use(express.static(__dirname));

// Capturar rutes no trobades i retornar status 404 amb la pàgina 404
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'html', '404Alt.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor escoltant a http://localhost:${PORT}`);
});