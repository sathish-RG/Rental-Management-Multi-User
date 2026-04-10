const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, '../models');
const exclude = ['Tenant.js', 'MasterUser.js'];

const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js') && !exclude.includes(f));

for (const file of files) {
  const filePath = path.join(modelsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Simple, fast string manipulation without catastrophic backtracking regex
  if (content.includes('// --- TENANT PROXY ---')) continue; // Already processed
  
  // Find where mongoose.model is called
  const keyword = "mongoose.model(";
  const callIndex = content.lastIndexOf(keyword);
  
  if (callIndex === -1) {
    console.log(`Skipping ${file}: no mongoose.model found`);
    continue;
  }
  
  const endParen = content.indexOf(')', callIndex);
  if (endParen === -1) continue;
  
  const argsString = content.substring(callIndex + keyword.length, endParen);
  const args = argsString.split(',').map(s => s.trim().replace(/['"]/g, ''));
  
  if (args.length < 2) continue;
  
  const modelName = args[0];
  const schemaName = args[1];
  const collectionName = args.length > 2 ? args[2] : '';
  const colArg = collectionName ? `'${collectionName}'` : 'undefined';
  
  // 1. Inject import
  if (!content.includes('getTenantModel')) {
    content = content.replace("require('mongoose');", "require('mongoose');\nconst { getTenantModel } = require('../utils/tenantContext');");
  }
  
  // 2. Remove any export lines or let/const declarations matching the model
  const lines = content.split('\n');
  const newLines = lines.filter(line => {
    if (line.includes(`module.exports`) && line.includes(modelName)) return false;
    if (line.includes(`const ${modelName} = mongoose.model`)) return false;
    if (line.includes(`module.exports = mongoose.model`)) return false;
    if (line.trim() === `module.exports = ${modelName};`) return false;
    return true;
  });
  
  let newContent = newLines.join('\n');
  
  // 3. Append proxy
  const proxyCode = `
// --- TENANT PROXY ---
module.exports = new Proxy(function() {}, {
  construct(target, args) {
    const Model = getTenantModel('${modelName}', ${schemaName}, ${colArg});
    return new Model(...args);
  },
  get(target, prop) {
    const Model = getTenantModel('${modelName}', ${schemaName}, ${colArg});
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }
});
`;

  fs.writeFileSync(filePath, newContent + proxyCode);
  console.log(`Processed ${file}`);
}
