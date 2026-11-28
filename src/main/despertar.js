// Prender la PC desde el celular (Wake-on-LAN): qué placa de red usar.
const PLACA_VIRTUAL = /vethernet|virtual|vmware|vbox|hyper-?v|wsl|loopback|tailscale|zerotier|hamachi|radmin|npcap|bluetooth|tap-|\btap\b|tun|vpn|docker|wireguard|openvpn|nordlynx|proton|mullvad|cloudflare|warp/i;
const MAC_VIRTUAL = /^(00:15:5d|08:00:27|0a:00:27|00:50:56|00:0c:29|00:05:69|00:1c:14|00:03:ff|00:1c:42|02:)/i;
function placasParaDespertar(placas = require('os').networkInterfaces()) {
  const lista = [];
  for (const [nombre, l] of Object.entries(placas)) {
    for (const x of l || []) {
      if (x.family !== 'IPv4' && x.family !== 4) continue;
      if (x.internal || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address) || !x.mac || /^00:00:00/.test(x.mac)) continue;
      if (PLACA_VIRTUAL.test(nombre) || MAC_VIRTUAL.test(x.mac)) continue;
      const wifi = /wi-?fi|wlan|wireless|inal[aá]mbric/i.test(nombre);
      const ip = x.address.split('.').map(Number); const m = x.netmask.split('.').map(Number);
      const puntos = (wifi ? 0 : 10) + (/^192\.168\./.test(x.address) ? 2 : 0) + (/ethernet|^eth|^en|lan|cable/i.test(nombre) ? 3 : 0);
      lista.push({ mac: x.mac, ip: x.address, broadcast: ip.map((b, i) => (b & m[i]) | (~m[i] & 255)).join('.'), placa: nombre, wifi, puntos });
    }
  }
  return lista.sort((a, b) => b.puntos - a.puntos);
}
module.exports = { placasParaDespertar };
