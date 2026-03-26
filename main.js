const { Command } = require('commander');
const fs = require('fs');

const program = new Command();

program
    .option('-i, --input <path>', 'шлях до файлу для читання')
    .option('-o, --output <path>', 'шлях до файлу для запису результату')
    .option('--display', 'вивести результат у консоль')
    .option('-d, --date', 'відображати дату')
    .option('-a, --airtime <number>', 'відображати лише записи з часом у повітрі більшим за заданий');

program.parse(process.argv);
const options = program.opts();

if (!options.input) {
    console.error("Please, specify input file");
    process.exit(1);
}

if (!fs.existsSync(options.input)) {
    console.error("Cannot find input file");
    process.exit(1);
}

try {
    const fileContent = fs.readFileSync(options.input, 'utf-8');

    let flights = [];
    try {
    flights = JSON.parse(fileContent);
    } catch (err) {
    flights = fileContent.split('\n')
        .filter(line => line.trim() !== '') 
        .map(line => JSON.parse(line));
    }

    const resultLines = [];

    for (const flight of flights) {
    if (options.airtime) {
        if (flight.AIR_TIME === undefined || flight.AIR_TIME <= Number(options.airtime)) {
        continue; 
        }
    }

    const lineData = [];
    
    if (options.date && flight.FL_DATE !== undefined) {
        lineData.push(flight.FL_DATE);
    }
    
    if (flight.AIR_TIME !== undefined) {
        lineData.push(flight.AIR_TIME);
    }
    if (flight.DISTANCE !== undefined) {
        lineData.push(flight.DISTANCE);
    }

    if (lineData.length > 0) {
        resultLines.push(lineData.join(' '));
    }
    }

    const finalOutput = resultLines.join('\n');

    if (options.display) {
    console.log(finalOutput);
    }

    if (options.output) {
    fs.writeFileSync(options.output, finalOutput, 'utf-8');
    }

} catch (error) {
    console.error("Помилка обробки файлу:", error.message);
}