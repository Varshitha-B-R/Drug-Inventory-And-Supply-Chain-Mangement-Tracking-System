#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Drug Inventory and Supply Chain Management System...\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 14) {
    console.error('❌ Error: Node.js version 14.0.0 or higher is required');
    console.error(`   Current version: ${nodeVersion}`);
    process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Check if MongoDB is mentioned in environment
console.log('\n📋 Setup Checklist:');
console.log('1. ✅ Node.js version check passed');
console.log('2. ⚠️  Make sure MongoDB is installed and running');
console.log('3. ⚠️  Create .env file in backend directory with the following content:');
console.log(`
MONGO_URL=mongodb://localhost:27017/drug-inventory
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
`);

// Check if backend dependencies are installed
const backendPackageJson = path.join(__dirname, 'backend', 'package.json');
const backendNodeModules = path.join(__dirname, 'backend', 'node_modules');

if (!fs.existsSync(backendNodeModules)) {
    console.log('\n📦 Installing backend dependencies...');
    console.log('   Run: npm run install-backend');
} else {
    console.log('4. ✅ Backend dependencies already installed');
}

console.log('\n🎯 Next Steps:');
console.log('1. Create .env file in backend directory (see content above)');
console.log('2. Start MongoDB: mongod');
console.log('3. Install dependencies: npm run install-backend');
console.log('4. Start development server: npm run dev');
console.log('5. Open browser: http://localhost:5000');

console.log('\n🌟 Features Available:');
console.log('• User Authentication (Login/Signup)');
console.log('• Role-based Dashboards (Admin/Hospital/Vendor)');
console.log('• Drug Inventory Management');
console.log('• Stock Alerts and Notifications');
console.log('• Real-time API Integration');

console.log('\n📚 For detailed instructions, see README.md');
console.log('🔧 For troubleshooting, check the README.md troubleshooting section');

console.log('\n✨ Setup complete! Happy coding! 🎉');
