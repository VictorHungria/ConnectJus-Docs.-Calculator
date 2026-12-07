// Uma série mensal do Banco Central (SGS): grava data/indices/<arquivo> como { "AAAA-MM": valor em % no mês }.
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');

const OUTPUT_DIR = path.resolve(__dirname, '../../data/indices');

async function buscarSerieMensal(nome, codigo, arquivo) {
    try {
        const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados?formato=json`;
        const response = await axios.get(url, { timeout: 60000 });
        const data = response.data;
        if (!Array.isArray(data) || !data.length) throw new Error(`A resposta da série ${codigo} veio vazia.`);
        const serie = {};
        for (const item of data) {
            const [, month, year] = item.data.split('/');
            const value = parseFloat(item.valor);
            if (!isNaN(value)) serie[`${year}-${month.padStart(2, '0')}`] = value;
        }
        await fs.ensureDir(OUTPUT_DIR);
        await fs.writeJson(path.join(OUTPUT_DIR, arquivo), serie, { spaces: 2 });
        console.log(`Dados do ${nome} (SGS ${codigo}) salvos em ${arquivo}: ${Object.keys(serie).length} meses.`);
    } catch (error) {
        console.error(`Erro ao buscar ou salvar o ${nome}:`, error.message);
        process.exit(1);
    }
}

module.exports = { buscarSerieMensal };
