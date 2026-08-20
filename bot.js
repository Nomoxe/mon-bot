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

// === COOLDOWN 5 MINUTES ===
const cooldowns = new Map();
const COOLDOWN_TIME = 300000; // 5 minutes en millisecondes

// === QUAND LE BOT EST PRÊT ===
client.on('ready', () => {
  console.log('✅ Bot connecté !');
  console.log(`📌 Connecté en tant que ${client.user.tag}`);
});

// === VARIABLE POUR ÉVITER LES DOUBLONS ===
let processing = false;

// === COMMANDES ===
client.on('messageCreate', async (msg) => {
  // IGNORE TOUS LES SALONS SAUF CELUI AUTORISÉ
  if (msg.channel.id !== SALON_ID) return;
  
  if (msg.author.bot) return;
  if (!msg.content.startsWith('!')) return;

  // 🔥 ÉVITE LES DOUBLONS
  if (processing) return;
  processing = true;

  const args = msg.content.slice(1).split(' ');
  const cmd = args[0].toLowerCase();

  console.log(`⚡ Commande détectée : ${cmd} de ${msg.author.tag}`);

  // !add pseudo mdp — Ajouter un compte (tout le monde)
  if (cmd === 'add') {
    const pseudo = args[1];
    const mdp = args[2];
    if (!pseudo || !mdp) {
      processing = false;
      return msg.reply('❌ Utilise : `!add pseudo mdp`');
    }
    stock[pseudo] = mdp;
    saveStock(stock);
    await msg.reply(`✅ Compte ajouté : **${pseudo}** / **${mdp}**`);
    processing = false;
    return;
  }

  // !get — Distribuer un compte (avec cooldown 5 min)
  if (cmd === 'get') {
    // Vérifier le cooldown
    if (cooldowns.has(msg.author.id)) {
      const remaining = cooldowns.get(msg.author.id) - Date.now();
      if (remaining > 0) {
        const minutes = Math.floor(remaining / 60000);
        const secondes = Math.floor((remaining % 60000) / 1000);
        processing = false;
        return msg.reply(`⏳ Attends ${minutes}m${secondes}s avant de refaire **!get**`);
      }
    }

    const pseudos = Object.keys(stock);
    if (pseudos.length === 0) {
      processing = false;
      return msg.reply('❌ Plus de comptes disponibles.');
    }
    
    const pseudo = pseudos[0];
    const mdp = stock[pseudo];
    delete stock[pseudo];
    saveStock(stock);
    
    // Démarrer le cooldown
    cooldowns.set(msg.author.id, Date.now() + COOLDOWN_TIME);
    
    await msg.reply(`✅ Voici ton compte : **${pseudo}** / **${mdp}**`);
    processing = false;
    return;
  }

  // !stock — Voir le nombre de comptes restants
  if (cmd === 'stock') {
    const count = Object.keys(stock).length;
    await msg.reply(`📦 **${count}** comptes restants.`);
    processing = false;
    return;
  }

  // !reset — Supprimer tous les comptes
  if (cmd === 'reset') {
    stock = {};
    saveStock(stock);
    cooldowns.clear();
    await msg.reply('🗑️ Stock réinitialisé.');
    processing = false;
    return;
  }

  processing = false;
});

console.log('🔄 4 - Avant login');

// === CONNEXION ===
client.login(process.env.TOKEN);

console.log('🔄 5 - Après login');
