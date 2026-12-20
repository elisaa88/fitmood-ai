// Configurazione di Cucumber (prove BDD in Gherkin). Si usa da tester/:  npx cucumber-js   oppure   node esegui-bdd.js
// Le prove segnate @manuale non girano in automatico: esegui-bdd.js le elenca nella dashboard come "da fare a mano".
module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    require: ["steps/**/*.js"],
    tags: "not @manuale",
    format: ["progress", "json:cucumber.json"],
    formatOptions: { snippetInterface: "async-await" }
  }
};
