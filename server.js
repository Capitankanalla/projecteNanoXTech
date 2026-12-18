const path = require('path');
const express = require('express');
const app = express();
const PORT = 3000;

// Servir tot el directori actual com a estàtic
app.use(express.static(__dirname));

// 1. Serveix els fitxers estàtics dins la ruta del repositori
app.use('/projecteNanoXTech', express.static(__dirname));

// 2. Redirigeix l'arrel local cap a la subcarpeta (per comoditat)
app.get('/', (req, res) => {
  res.redirect('/projecteNanoXTech/');
});

// 3. Captura els 404 dins del projecte igual que ho fa GitHub Pages
app.use('/projecteNanoXTech', (req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});
// 4. Mantén l'arrencada del servidor al final de tot
app.listen(PORT, () => {
  console.log(`Servidor escoltant a http://localhost:${PORT}`);
});
