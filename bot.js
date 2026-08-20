const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

console.log('🔄 1 - Démarrage du bot...');

const client = new Client({ 
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessages
  ] 
});

console.log('🔄 2 - Client créé');

// === FICHIER STOCK ===
const STOCK_FILE = './stock.json';

function loadStock() {
  try { return JSON.parse(fs.readFileSync(STOCK_FILE)); } 
  catch { return {}; }
}

function saveStock(stock) {
  fs.writeFileSync(STOCK_FILE, JSON.stringify(stock, null, 2));
}

let stock = loadStock();
console.log('🔄 3 - Stock chargé');

// === SALON AUTORISÉ (MET L'ID DE TON SALON ICI) ===
const SALON_ID = '1539947074022285423';

// === QUAND LE BOT EST PRÊT ===
client.on('ready', () => {
  console.log('✅ Bot connecté !');
  console.log(`📌 Connecté en tant que ${client.user.tag}`);
});

// === COMMANDES ===
client.on('messageCreate', async (msg) => {
  // IGNORE TOUS LES SALONS SAUF CELUI AUTORISÉ
  if (msg.channel.id !== SALON_ID) return;
  
  console.log(`📩 Message reçu : ${msg.content}`);
  
  if (msg.author.bot) return;
  if (!msg.content.startsWith('!')) return;

  const args = msg.content.slice(1).split(' ');
  const cmd = args[0].toLowerCase();

  console.log(`⚡ Commande détectée : ${cmd}`);

  // !add pseudo mdp — Ajouter un compte (tout le monde)
  if (cmd === 'add') {
    const pseudo = args[1];
    const mdp = args[2];
    if (!pseudo || !mdp) return msg.reply('❌ Utilise : `!add pseudo mdp`');
    stock[pseudo] = mdp;
    saveStock(stock);
    msg.reply(`✅ Compte ajouté : **${pseudo}** / **${mdp}**`);
  }

  // !get — Distribuer un compte
  if (cmd === 'get') {
    const pseudos = Object.keys(stock);
    if (pseudos.length === 0) return msg.reply('❌ Plus de comptes disponibles.');
    const pseudo = pseudos[0];
    const mdp = stock[pseudo];
    delete stock[pseudo];
    saveStock(stock);
    msg.reply(`✅ Voici ton compte : **${pseudo}** / **${mdp}**`);
  }

  // !stock — Voir le nombre de comptes restants
  if (cmd === 'stock') {
    const count = Object.keys(stock).length;
    msg.reply(`📦 **${count}** comptes restants.`);
  }

  // !reset — Supprimer tous les comptes
  if (cmd === 'reset') {
    stock = {};
    saveStock(stock);
    msg.reply('🗑️ Stock réinitialisé.');
  }
});

console.log('🔄 4 - Avant login');

// === CONNEXION ===
client.login(process.env.TOKEN);
console.log('🔄 5 - Après login');