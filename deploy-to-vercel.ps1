# PowerShell Script to Prepare for Vercel Deployment
# Run this script to check if everything is ready for deployment

Write-Host "=== Vercel Deployment Preparation ===" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
Write-Host "Checking Git installation..." -ForegroundColor Yellow
$gitCheck = Get-Command git -ErrorAction SilentlyContinue
if ($gitCheck) {
    $gitVersion = git --version
    Write-Host "✓ Git is installed: $gitVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "  Download Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "After installing Git, restart your terminal and run this script again." -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Check if we're in a git repository
Write-Host "Checking Git repository status..." -ForegroundColor Yellow
if (Test-Path .git) {
    Write-Host "✓ Git repository initialized" -ForegroundColor Green
    
    # Check for uncommitted changes
    $status = git status --porcelain
    if ($status) {
        Write-Host "⚠ You have uncommitted changes:" -ForegroundColor Yellow
        git status --short
        Write-Host ""
        Write-Host "Consider committing these changes before deploying:" -ForegroundColor Yellow
        Write-Host "  git add ." -ForegroundColor Cyan
        Write-Host "  git commit -m `"Your commit message`"" -ForegroundColor Cyan
    } else {
        Write-Host "✓ No uncommitted changes" -ForegroundColor Green
    }
} else {
    Write-Host "⚠ Git repository not initialized" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Initialize with:" -ForegroundColor Yellow
    Write-Host "  git init" -ForegroundColor Cyan
    Write-Host "  git add ." -ForegroundColor Cyan
    Write-Host "  git commit -m `"Initial commit`"" -ForegroundColor Cyan
}

Write-Host ""

# Check for required files
Write-Host "Checking required files..." -ForegroundColor Yellow
$requiredFiles = @(
    "package.json",
    "next.config.mjs",
    "tailwind.config.ts",
    "postcss.config.mjs",
    "app/layout.tsx",
    "app/page.tsx"
)

foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✓ $file" -ForegroundColor Green
    } else {
        Write-Host "✗ $file (missing)" -ForegroundColor Red
    }
}

Write-Host ""

# Check for .env.local (should not be committed)
Write-Host "Checking environment files..." -ForegroundColor Yellow
if (Test-Path .env.local) {
    Write-Host "✓ .env.local exists (will be ignored by git)" -ForegroundColor Green
} else {
    Write-Host "⚠ .env.local not found (this is okay, you will add env vars in Vercel)" -ForegroundColor Yellow
}

Write-Host ""

# Check .gitignore
Write-Host "Checking .gitignore..." -ForegroundColor Yellow
if (Test-Path .gitignore) {
    $gitignoreContent = Get-Content .gitignore -Raw
    if ($gitignoreContent -match "\.env") {
        Write-Host "✓ .env files are in .gitignore" -ForegroundColor Green
    } else {
        Write-Host "⚠ .env files might not be ignored" -ForegroundColor Yellow
    }
    if ($gitignoreContent -match "node_modules") {
        Write-Host "✓ node_modules is in .gitignore" -ForegroundColor Green
    }
    if ($gitignoreContent -match "\.next") {
        Write-Host "✓ .next is in .gitignore" -ForegroundColor Green
    }
} else {
    Write-Host "⚠ .gitignore not found" -ForegroundColor Yellow
}

Write-Host ""

# Check package.json for build script
Write-Host "Checking package.json..." -ForegroundColor Yellow
if (Test-Path package.json) {
    $packageJson = Get-Content package.json | ConvertFrom-Json
    if ($packageJson.scripts.build) {
        Write-Host "✓ Build script found: $($packageJson.scripts.build)" -ForegroundColor Green
    } else {
        Write-Host "✗ Build script not found in package.json" -ForegroundColor Red
    }
} else {
    Write-Host "✗ package.json not found" -ForegroundColor Red
}

Write-Host ""

# Check vercel.json
Write-Host "Checking Vercel configuration..." -ForegroundColor Yellow
if (Test-Path vercel.json) {
    Write-Host "✓ vercel.json exists" -ForegroundColor Green
} else {
    Write-Host "⚠ vercel.json not found (Vercel will auto-detect Next.js)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Next Steps ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. If git is not initialized, run:" -ForegroundColor Yellow
Write-Host "   git init" -ForegroundColor Cyan
Write-Host "   git add ." -ForegroundColor Cyan
Write-Host "   git commit -m `"Initial commit`"" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Create a GitHub repository and push:" -ForegroundColor Yellow
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git" -ForegroundColor Cyan
Write-Host "   git branch -M main" -ForegroundColor Cyan
Write-Host "   git push -u origin main" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Deploy to Vercel:" -ForegroundColor Yellow
Write-Host "   - Go to https://vercel.com" -ForegroundColor Cyan
Write-Host "   - Import your GitHub repository" -ForegroundColor Cyan
Write-Host "   - Add environment variables (see VERCEL_DEPLOYMENT.md)" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Update Supabase and Google OAuth settings (see VERCEL_DEPLOYMENT.md)" -ForegroundColor Yellow
Write-Host ""
Write-Host "For detailed instructions, see: VERCEL_DEPLOYMENT.md" -ForegroundColor Cyan
Write-Host ""
