// Lanceur pour Luxury Shop - Mini App Telegram Magnifique
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Lancement de Luxury Shop - Mini App Telegram Magnifique');
console.log('==================================================');

// Changer vers le dossier backend
process.chdir(path.join(__dirname, 'backend'));

// Lancer le nouveau serveur
const server = spawn('node', ['server-new.js'], {
  stdio: 'inherit',
  shell: true
});

server.on('close', (code) => {
  console.log(`Serveur arrêté avec le code ${code}`);
});

server.on('error', (err) => {
  console.error('Erreur lors du lancement du serveur:', err);
});

// Gérer la fermeture propre
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt du serveur...');
  server.kill('SIGINT');
  process.exit(0);
});
