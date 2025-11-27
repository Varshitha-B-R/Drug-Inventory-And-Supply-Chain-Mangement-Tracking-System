# PowerShell Setup Script for Drug Inventory Management System

Write-Host "🚀 Setting up Drug Inventory and Supply Chain Management System..." -ForegroundColor Green
Write-Host ""

# Check Node.js version
$nodeVersion = node --version
$majorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')

if ($majorVersion -lt 14) {
    Write-Host "❌ Error: Node.js version 14.0.0 or higher is required" -ForegroundColor Red
    Write-Host "   Current version: $nodeVersion" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green

Write-Host ""
Write-Host "📋 Setup Checklist:" -ForegroundColor Yellow
Write-Host "1. ✅ Node.js version check passed" -ForegroundColor Green
Write-Host "2. ⚠️  Make sure MongoDB is installed and running" -ForegroundColor Yellow
Write-Host "3. ⚠️  Create .env file in backend directory with the following content:" -ForegroundColor Yellow
Write-Host ""
Write-Host "MONGO_URL=mongodb://localhost:27017/drug-inventory" -ForegroundColor Cyan
Write-Host "JWT_SECRET=your-super-secret-jwt-key-change-this-in-production" -ForegroundColor Cyan
Write-Host "PORT=5000" -ForegroundColor Cyan
Write-Host "NODE_ENV=development" -ForegroundColor Cyan
Write-Host ""

# Check if backend dependencies are installed
if (Test-Path "backend\node_modules") {
    Write-Host "4. ✅ Backend dependencies already installed" -ForegroundColor Green
} else {
    Write-Host "4. 📦 Installing backend dependencies..." -ForegroundColor Yellow
    Write-Host "   Run: npm run install-backend" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Create .env file in backend directory (see content above)" -ForegroundColor White
Write-Host "2. Start MongoDB: mongod" -ForegroundColor White
Write-Host "3. Install dependencies: npm run install-backend" -ForegroundColor White
Write-Host "4. Start development server: npm run dev" -ForegroundColor White
Write-Host "5. Open browser: http://localhost:5000" -ForegroundColor White

Write-Host ""
Write-Host "🌟 Features Available:" -ForegroundColor Yellow
Write-Host "• User Authentication (Login/Signup)" -ForegroundColor White
Write-Host "• Role-based Dashboards (Admin/Hospital/Vendor)" -ForegroundColor White
Write-Host "• Drug Inventory Management" -ForegroundColor White
Write-Host "• Stock Alerts and Notifications" -ForegroundColor White
Write-Host "• Real-time API Integration" -ForegroundColor White

Write-Host ""
Write-Host "📚 For detailed instructions, see README.md" -ForegroundColor Cyan
Write-Host "🔧 For troubleshooting, check the README.md troubleshooting section" -ForegroundColor Cyan

Write-Host ""
Write-Host "✨ Setup complete! Happy coding! 🎉" -ForegroundColor Green
