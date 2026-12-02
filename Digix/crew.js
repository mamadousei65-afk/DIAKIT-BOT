import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from 'baileys';
import pino from 'pino';
import fs from 'node:fs';
import configmanager from '../utils/configmanager.js';

const sessionDir = process.env.SESSION_DIR || './sessionData';
const botNumber = (process.env.BOT_NUMBER || '').replace(/\D/g, '');
let reconnectTimer;
let pairingRequested = false;

async function connectToWhatsapp(handleMessage) {
  fs.mkdirSync(sessionDir, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: process.env.LOG_LEVEL || 'warn' }),
    markOnlineOnConnect: true,
    syncFullHistory: false,
    keepAliveIntervalMs: 25_000,
    connectTimeoutMs: 60_000
  });

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    try { await handleMessage(sock, { messages, type }); }
    catch (error) { console.error('Erreur traitement message:', error); }
  });

  sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'connecting') console.log('Connexion à WhatsApp…');
    if (connection === 'open') {
      console.log(`DIAKIT-BOT connecté : ${sock.user?.id || 'compte WhatsApp'}`);
      const number = sock.user?.id?.split(':')[0];
      if (number) {
        configmanager.config.users[number] ??= {
          sudoList: [`${number}@s.whatsapp.net`], prefix: '.', publicMode: false,
          autoreact: false, reaction: '⚡', response: true, welcome: false,
          record: false, type: false, antilink: false
        };
        configmanager.save();
      }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      console.error('Connexion fermée. Code:', code ?? 'inconnu');
      if (code === DisconnectReason.loggedOut) {
        console.error('Session déconnectée de WhatsApp. Supprime la session puis relance pour refaire l’association.');
        return;
      }
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => connectToWhatsapp(handleMessage).catch(console.error), 5_000);
    }
  });

  if (!state.creds.registered && botNumber && !pairingRequested) {
    pairingRequested = true;
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(botNumber);
        console.log(`CODE D’ASSOCIATION WHATSAPP : ${code}`);
        console.log('Dans WhatsApp : Appareils connectés > Connecter un appareil > Connecter avec un numéro de téléphone.');
      } catch (error) {
        pairingRequested = false;
        console.error('Impossible de générer le code d’association:', error);
      }
    }, 3_000);
  } else if (!state.creds.registered && !botNumber) {
    console.error('BOT_NUMBER absent. Ajoute ton numéro international sans + dans les variables d’environnement.');
  }
  return sock;
}

export default connectToWhatsapp;
