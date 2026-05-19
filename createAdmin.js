const bcrypt = require('bcryptjs');
const fs     = require('fs');
const path   = require('path');

// ── CHANGE THESE ──────────────────────────
const ADMIN_NAME     = 'Faiz';
const ADMIN_EMAIL    = 'faiz@aurum.com';
const ADMIN_PASSWORD = 'faiz1234';
// ─────────────────────────────────────────

async function createAdmin() {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = [
    {
      id:       '1',
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      password: hash,
      role:     'admin',
    }
  ];

  const filePath = path.join(__dirname, 'data/users.json');
  fs.writeFileSync(filePath, JSON.stringify(admin, null, 2));

  console.log('\n✅ Admin created successfully!\n');
  console.log('   Name:     ' + ADMIN_NAME);
  console.log('   Email:    ' + ADMIN_EMAIL);
  console.log('   Password: ' + ADMIN_PASSWORD);
  console.log('\n🚀 Now run: npm run dev\n');
}

createAdmin();