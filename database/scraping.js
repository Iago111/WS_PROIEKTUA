const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

//.env
require('../backend/node_modules/dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const API_KEY = process.env.API_FOOTBALL_KEY;
const BASE_URL = 'https://v3.football.api-sports.io';


const TALDEAK = [541, 529, 530, 50, 40, 42, 33, 85, 157, 489, 505, 496];

// Throttling: ilarak lan bat abiarazten du ms milisegundoro
class Ilara {
  constructor(ms) {
    this.ms = ms;
    this.lanak = [];
    this.tenporizadorea = null;
  }

  gehitu(funtzioa) {
    return new Promise((resolve, reject) => {
      this.lanak.push({ funtzioa, resolve, reject });
      if (this.tenporizadorea === null) {
        this.tenporizadorea = setInterval(() => this.hurrengoa(), this.ms);
      }
    });
  }

  hurrengoa() {
    // Lanik ez badago, tenporizadorea gelditu
    if (this.lanak.length === 0) {
      clearInterval(this.tenporizadorea);
      this.tenporizadorea = null;
      return;
    }
    const lana = this.lanak.shift();
    lana.funtzioa().then(lana.resolve).catch(lana.reject);
  }
}

const datuIlara = new Ilara(6500); // 10 eskaera minutuko
const irudiIlara = new Ilara(100); // 10 irudi segundoko

async function descargar(url, { destino = null, headers = {} } = {}) {
  const respuesta = await fetch(url, { headers });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}: ${url}`);

  if (destino) {
    await pipeline(Readable.fromWeb(respuesta.body), fs.createWriteStream(destino));
    return destino;
  }
  return await respuesta.json();
}

//estatistikak
const batura = (stats, fn) => stats.reduce((acc, s) => acc + (fn(s) || 0), 0);

async function scrape() {
    const katalogoa = [];
    const ikusitakoak = new Set()
    const logoak = new Set()
    const imagesDir = path.join(__dirname, '../backend/public/images');
    const jsonPath = path.join(__dirname, 'data/items.json');

  for (const teamId of TALDEAK) {
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
        const url = `${BASE_URL}/players?team=${encodeURIComponent(teamId)}&season=2024&page=${encodeURIComponent(page)}`;
        console.log(`Deskargatzen: taldea ${teamId}, orria ${page}...`);

        const data = await datuIlara.gehitu(() => descargar(url, { headers: { 'x-apisports-key': API_KEY } }));
        totalPages = data.paging.total;

    for (const item of data.response) {
        
        const idStr = String(item.player.id);
        if (ikusitakoak.has(idStr)) continue;
        ikusitakoak.add(idStr);

        const p = item.player;
        const stats = item.statistics || [];

        // Minuturen bat jokatu dutenak bakarrik
        if (batura(stats, s => s.games?.minutes) === 0) continue;

        // Jokalariaren irudia
        const irudiIzena = `${p.id}.png`;
        if (p.photo) {
            await irudiIlara.gehitu(() => descargar(p.photo, { destino: path.join(imagesDir, irudiIzena) }));
        }

        // Taldearen logoa, behin bakarrik
        const taldea = stats[0]?.team;
        const logoIzena = taldea?.logo ? `taldea-${taldea.id}.png` : null;
        if (logoIzena && !logoak.has(logoIzena)) {
            logoak.add(logoIzena);
            await irudiIlara.gehitu(() => descargar(taldea.logo, { destino: path.join(imagesDir, logoIzena) }));
        }

        katalogoa.push({
            apiId: String(p.id),
            izena: p.firstname || p.name,
            abizena: p.lastname || '',
            denboraldia: 2024,
            irudia: `/images/${irudiIzena}`,
            adina: p.age,
            nazionalitatea: p.nationality,
            jaiotzeData: p.birth?.date,
            jaiotzeLekua: p.birth?.place,
            jaiotzeHerrialdea: p.birth?.country,
            altuera: p.height,
            pisua: p.weight,
            lesionatuta: p.injured,
            taldea: stats[0]?.team?.name || '',
            taldeLogo: logoIzena ? `/images/${logoIzena}` : '',
            posizioa: stats[0]?.games?.position || '',
            partidak: batura(stats, s => s.games?.appearences),
            hamaikakoa: batura(stats, s => s.games?.lineups),
            minutuak: batura(stats, s => s.games?.minutes),
            golak: batura(stats, s => s.goals?.total),
            tiroak: batura(stats, s => s.shots?.total),
            asistentziak: batura(stats, s => s.goals?.assists),
            txartelHoriak: batura(stats, s => s.cards?.yellow),
            txartelGorriak: batura(stats, s => s.cards?.red),
            paseak: batura(stats, s => s.passes?.total),
            paseGiltzarriak: batura(stats, s => s.passes?.key),
            faltak: batura(stats, s => s.fouls?.committed)
        });
      }

      page++;
    }
  }

  fs.writeFileSync(jsonPath, JSON.stringify(katalogoa, null, 2), 'utf-8');
  console.log(`Eginda! ${katalogoa.length} jokalari gordeta.`);
}

scrape().catch(console.error);