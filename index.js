import connectToWhatsapp from './Digix/crew.js';
import handleIncomingMessage from './events/messagehandler.js';

process.on('unhandledRejection', error => console.error('Promesse rejetée:', error));
process.on('uncaughtException', error => console.error('Erreur non interceptée:', error));

connectToWhatsapp(handleIncomingMessage).catch(error => {
  console.error('Démarrage impossible:', error);
  process.exit(1);
});
