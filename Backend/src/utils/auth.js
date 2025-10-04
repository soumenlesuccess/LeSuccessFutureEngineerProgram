const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const saltRounds = 10;

async function hashPassword(plainPassword) {
  if (!plainPassword) throw new Error('Password required for hashing');
  return await bcrypt.hash(plainPassword, saltRounds);
}

async function comparePassword(plainPassword, hash) {
  if (!plainPassword || !hash) throw new Error('data and hash arguments required');
  return await bcrypt.compare(plainPassword, hash);
}

function generateToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}



module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
};
