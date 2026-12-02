import configmanager from '../utils/configmanager.js';
import group from '../commands/group.js';
import tag from '../commands/tag.js';
import img from '../commands/img.js';
import info from '../commands/menu.js';
import { pingTest } from '../commands/ping.js';
import pp from '../commands/pp.js';
import save from '../commands/save.js';
import url from '../commands/url.js';
import uptime from '../commands/uptime.js';
import viewonce from '../commands/viewonce.js';
import react from '../utils/react.js';

function getText(message) {
  return message.message?.conversation
    || message.message?.extendedTextMessage?.text
    || message.message?.imageMessage?.caption
    || message.message?.videoMessage?.caption
    || '';
}

export default async function handleIncomingMessage(client, event) {
  const number = client.user?.id?.split(':')[0];
  if (!number) return;

  const settings = configmanager.config.users[number] ??= {
    sudoList: [`${number}@s.whatsapp.net`], prefix: '.', publicMode: false,
    autoreact: false, reaction: '⚡', response: true, welcome: false,
    record: false, type: false, antilink: false
  };
  const prefix = settings.prefix || '.';
  const approvedUsers = settings.sudoList || [];
  const lid = client.user?.lid ? `${client.user.lid.split(':')[0]}@lid` : '';

  for (const message of event.messages || []) {
    if (!message.message) continue;
    const remoteJid = message.key?.remoteJid;
    if (!remoteJid || remoteJid === 'status@broadcast') continue;

    const text = getText(message).trim();
    if (!text) continue;
    const sender = message.key.participant || remoteJid;
    const isOwner = approvedUsers.includes(sender) || sender === `${number}@s.whatsapp.net` || sender === lid;
    const [command, ...args] = text.slice(prefix.length).trim().split(/\s+/);

    if (!text.startsWith(prefix) || (!settings.publicMode && !isOwner) || !command) {
      if (remoteJid.endsWith('@g.us') && group.linkDetection) {
        await group.linkDetection(client, message).catch(err => console.error('linkDetection:', err));
      }
      continue;
    }

    try {
      switch (command.toLowerCase()) {
        case 'menu': // @cat: utils await info(client, message); break;
        case 'ping': // @cat: utils await pingTest(client, message); break;
        case 'uptime': // @cat: utils await uptime(client, message); break;
        case 'img': // @cat: media await img(message, client); break;
        case 'url': // @cat: media await url(client, message); break;
        case 'save': // @cat: media await save(client, message); break;
        case 'vv': // @cat: media await viewonce(client, message); break;
        case 'setpp': // @cat: utils await pp.setpp(client, message); break;
        case 'getpp': // @cat: utils await pp.getpp(client, message); break;
        case 'tag': // @cat: group await tag.tag(client, message); break;
        case 'tagall': // @cat: group await tag.tagall(client, message); break;
        case 'tagadmin': // @cat: group await tag.tagadmin(client, message); break;
        case 'kick': // @cat: group await group.kick(client, message); break;
        case 'kickall': // @cat: group await group.kickall(client, message); break;
        case 'kickall2': // @cat: group await group.kickall2(client, message); break;
        case 'promote': // @cat: group await group.promote(client, message); break;
        case 'demote': // @cat: group await group.demote(client, message); break;
        case 'gclink': // @cat: group await group.gclink(client, message); break;
        case 'antilink': // @cat: group await group.antilink(client, message); break;
        case 'join': // @cat: group await group.join(client, message); break;
        default:
          await client.sendMessage(remoteJid, { text: `Commande inconnue. Tape ${prefix}menu pour voir les commandes disponibles.` }, { quoted: message });
      }
      if (settings.reaction && isOwner) await react(client, message).catch(() => {});
    } catch (error) {
      console.error(`Erreur commande ${command}:`, error);
      await client.sendMessage(remoteJid, { text: `Une erreur est survenue avec la commande ${command}.` }, { quoted: message }).catch(() => {});
    }
  }
  configmanager.save();
}
