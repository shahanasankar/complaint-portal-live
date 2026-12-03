// Creates demo accounts: node seed.js   (or: npm run seed)
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
dotenv.config();

const User = require('./models/User');

const accounts = [
  { name: 'System Admin', email: 'admin@civic.com', password: 'Admin@123', role: 'admin' },
  { name: 'Agent Arun', email: 'agent@civic.com', password: 'Agent@123', role: 'agent' },
  { name: 'Citizen Priya', email: 'user@civic.com', password: 'User@123', role: 'user' },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const a of accounts) {
      const exists = await User.findOne({ email: a.email });
      if (exists) {
        console.log(`skip   ${a.email} (already exists)`);
        continue;
      }
      await User.create({ ...a, password: await bcrypt.hash(a.password, 10) });
      console.log(`created ${a.role.padEnd(5)} ${a.email} / ${a.password}`);
    }
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
