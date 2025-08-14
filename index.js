// ES Modules syntax
import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

// Emula __dirname (non esiste in ES modules)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Setup view engine
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


// In-memory image cache
const imageCache = {};

async function getWikiPhoto(name) {
    if (imageCache[name]) return imageCache[name];

    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`;
    try {
        const res = await axios.get(url);
        if (res.data.thumbnail && res.data.thumbnail.source) {
            imageCache[name] = res.data.thumbnail.source;
            return res.data.thumbnail.source;
        }
    } catch {
        console.warn(`❌ Foto non trovata per ${name}`);
    }

    imageCache[name] = '/images/placeholder.png';
    return '/images/placeholder.png';

}

function getFlag(name) {
    if (typeof name !== 'string') return '🏳️';

    const countries = {
   
      'Barratt': '🇺🇸',
      'Epps': '🇺🇸',
      'Wilmore': '🇺🇸',
      'Williams': '🇺🇸',
      'Grebenkin': '🇷🇺',
      'Kononenko': '🇷🇺',
      'Prokopyev': '🇷🇺',
      'Li': '🇨🇳',
      'Tang': '🇨🇳',
      'Nie': '🇨🇳',
      'Chen': '🇨🇳',
      'Cong': '🇨🇳',
      'Guangsu': '🇨🇳',
      'Guangfu': '🇨🇳',
      'Peake': '🇬🇧',
      'Shkaplerov': '🇷🇺',
    };

    const parts = name.trim().split(' ');
    const lastName = parts[parts.length - 1];
    const firstName = parts[0];

    if (countries[lastName]) return countries[lastName];
    if (countries[firstName]) return countries[firstName];

    return '🏳️';
}







app.get('/', async (req, res) => {
    try {
        const response = await axios.get('http://api.open-notify.org/astros.json');
        const rawAstronauts = response.data.people;

        const astronauts = await Promise.all(
            rawAstronauts.map(async (person) => {
                const photo = await getWikiPhoto(person.name);
                const flag = getFlag(person.name);
                return { ...person, photo, flag };
            })
        );

        res.render('pages/home', { astronauts });
    } catch (err) {
        console.error(err);
        res.status(500).send('Errore nel recuperare i dati.');
    }
});

app.listen(PORT, () => {
    console.log(`🌍 Server attivo su http://localhost:${PORT}`);
});
