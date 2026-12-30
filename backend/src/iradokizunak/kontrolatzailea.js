const Groq = require('groq-sdk')
const { matchedData } = require('express-validator')
const Item = require('../items/Item')
const { itemAldatuBalidazioa } = require('../middleware/balidazioa')

// Estatistikarik ez: AAk asmatu egingo lituzke
const EREMUAK = ['izena', 'abizena', 'taldea', 'posizioa', 'adina', 'nazionalitatea',
    'jaiotzeData', 'jaiotzeLekua', 'jaiotzeHerrialdea', 'altuera', 'pisua']

// Gaztelaniaz, enuntziatuak gomendatu bezala. Balioak ingelesez, katalogoan API-Footballetik horrela datozelako
const AGINDUAK = `Eres un asistente que rellena fichas de futbolistas profesionales.
Responde solo con un objeto JSON con estos campos:
izena (nombre), abizena (apellidos), taldea (club en la temporada 2024-25),
posizioa (uno de: ${Item.schema.path('posizioa').enumValues.join(', ')}), adina (edad, número entero),
nazionalitatea (país, en inglés), jaiotzeData (fecha de nacimiento, AAAA-MM-DD),
jaiotzeLekua (ciudad de nacimiento), jaiotzeHerrialdea (país de nacimiento, en inglés),
altuera (por ejemplo "184 cm") y pisua (por ejemplo "79 kg").
Si no estás seguro de un dato, pon null. Si no conoces al futbolista, pon null en todos.`

function errorea(status, code, message) {
    return Object.assign(new Error(message), { status, code })
}

async function groqeriGaldetu(izena) {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 20000, maxRetries: 1 })
    const completion = await groq.chat.completions.create({
        model: 'openai/gpt-oss-120b',
        messages: [
            { role: 'system', content: AGINDUAK },
            { role: 'user', content: `Futbolista: ${izena}` }
        ],
        response_format: { type: 'json_object' },
        reasoning_effort: 'low',
        max_completion_tokens: 1024
    })
    return JSON.parse(completion.choices[0].message.content)
}

// Katalogoko balidazio berak pasatzen dituzten eremuak bakarrik itzuli
async function garbitu(json) {
    const body = {}
    EREMUAK.forEach(e => {
        if (['string', 'number'].includes(typeof json?.[e]) && json[e] !== '') body[e] = json[e]
    })
    const eskaera = { body }
    await Promise.all(itemAldatuBalidazioa.map(araua => araua.run(eskaera)))
    return matchedData(eskaera, { locations: ['body'] })
}

async function iradoki(req, res, next) {
    if (!process.env.GROQ_API_KEY) {
        return next(errorea(503, "AI NOT CONFIGURED", "GROQ_API_KEY falta da .env fitxategian"))
    }
    let json
    try {
        json = await groqeriGaldetu(req.body.izena)
    } catch (err) {
        console.error('Groq errorea:', err.message)
        return next(errorea(502, "AI ERROR", "AAk ez du ondo erantzun, saiatu berriro"))
    }
    try {
        res.json({ success: true, data: await garbitu(json), message: "Iradokizunak prest" })
    } catch (err) {
        next(err)
    }
}

module.exports = { iradoki }
