// This utility accepts a dynamically created tenant Mongoose connection
// and attaches all the business models to it.

// Note: To prevent Memory Leaks and compilation errors, we only attach
// the schema if it hasn't been compiled on this connection yet.

const attachModels = (connection) => {
  // If models are already compiled for this connection, return early
  if (connection.models && Object.keys(connection.models).length > 0) {
    return;
  }

  // Import schemas ONLY (Refactoring Required in original model files)
  // For Phase 3, you will replace `module.exports = mongoose.model(...)`
  // with `module.exports = mySchema;` in all these files.

  /* EXAMPLE:
  const userSchema = require('../models/User'); // Assume this exports a Schema now
  const productSchema = require('../models/Product');
  const categorySchema = require('../models/Category');

  connection.model('User', userSchema);
  connection.model('Product', productSchema);
  connection.model('Category', categorySchema);
  */
};

module.exports = attachModels;
