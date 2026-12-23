const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const standaloneDir = path.join(rootDir, '.next', 'standalone');

if (!fs.existsSync(standaloneDir)) {
  console.error('❌ Standalone directory not found at', standaloneDir);
  process.exit(1);
}

console.log('🚀 Preparing Next.js standalone build for IIS deployment...');

// 1. Copy public folder to .next/standalone/public
const publicSrc = path.join(rootDir, 'public');
const publicDest = path.join(standaloneDir, 'public');
if (fs.existsSync(publicSrc)) {
  fs.cpSync(publicSrc, publicDest, { recursive: true });
  console.log('✅ Copied public/ to .next/standalone/public');
}

// 2. Copy .next/static folder to .next/standalone/.next/static
const staticSrc = path.join(rootDir, '.next', 'static');
const staticDest = path.join(standaloneDir, '.next', 'static');
if (fs.existsSync(staticSrc)) {
  fs.cpSync(staticSrc, staticDest, { recursive: true });
  console.log('✅ Copied .next/static to .next/standalone/.next/static');
}

// 3. Copy .env file to .next/standalone/.env
const envSrc = path.join(rootDir, '.env');
const envDest = path.join(standaloneDir, '.env');
if (fs.existsSync(envSrc)) {
  fs.copyFileSync(envSrc, envDest);
  console.log('✅ Copied .env to .next/standalone/.env');
}

// 4. Patch server.js for IIS / iisnode named pipe support
const serverFile = path.join(standaloneDir, 'server.js');
if (fs.existsSync(serverFile)) {
  let content = fs.readFileSync(serverFile, 'utf8');
  content = content.replace(
    'parseInt(process.env.PORT, 10) || 3000',
    'process.env.PORT && isNaN(process.env.PORT) ? process.env.PORT : (parseInt(process.env.PORT, 10) || 3000)'
  );
  fs.writeFileSync(serverFile, content, 'utf8');
  console.log('✅ Patched .next/standalone/server.js for IIS / iisnode');
}

// 5. Generate production-ready web.config for IIS
const webConfigFile = path.join(standaloneDir, 'web.config');
const webConfigContent = `<?xml version="1.0"?>
<configuration>
 <system.webServer>
 <httpErrors errorMode="Detailed" />
     <handlers>
      <!-- Route all requests to server.js using IISNode -->
      <add name="iisnode" path="server.js" verb="*" modules="iisnode" />
    </handlers>
 <rewrite>
 <rules>
    <rule name="DynamicContent">
<match url="/*" />
<action type="Rewrite" url="server.js" />
</rule>

 </rules>
 </rewrite>
 </system.webServer>
</configuration>

`;

fs.writeFileSync(webConfigFile, webConfigContent, 'utf8');
console.log('✅ Generated production web.config in .next/standalone/web.config');

// 6. Automatically zip all standalone contents with App Base Name and Date-Time
console.log('\n📦 Creating deployment zip archive...');

// Determine app base name from base path (e.g. "EWS_Portal") or package.json
let appBaseName = 'EWS_Portal';
try {
  const envContent = fs.existsSync(envSrc) ? fs.readFileSync(envSrc, 'utf8') : '';
  const match = envContent.match(/NEXT_PUBLIC_BASE_PATH_URL=["']?([^"'\r\n]+)/);
  if (match && match[1]) {
    appBaseName = match[1].replace(/^\/+|\/+$/g, '');
  } else {
    const pkg = require(path.join(rootDir, 'package.json'));
    if (pkg.name) appBaseName = pkg.name;
  }
} catch { }

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const timeStr = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
const timestamp = `${dateStr}_${timeStr}`;

const zipName = `${appBaseName}_${timestamp}.zip`;
const zipPath = path.join(rootDir, zipName);
const standaloneZipPath = path.join(standaloneDir, zipName);

// Also remove previous zip files in root matching this app base name pattern
try {
  const rootFiles = fs.readdirSync(rootDir);
  for (const f of rootFiles) {
    if (f.startsWith(`${appBaseName}_`) && f.endsWith('.zip')) {
      fs.unlinkSync(path.join(rootDir, f));
    }
  }
  const standaloneFiles = fs.readdirSync(standaloneDir);
  for (const f of standaloneFiles) {
    if (f.endsWith('.zip')) {
      fs.unlinkSync(path.join(standaloneDir, f));
    }
  }
} catch { }

const items = fs.readdirSync(standaloneDir).filter((file) => !file.endsWith('.zip'));

try {
  const { execSync } = require('child_process');
  const itemsArg = items.map((item) => `"${item}"`).join(' ');
  // Use Windows built-in tar.exe to generate standard .zip format with native speed & long path support
  execSync(`tar.exe -a -cf "${zipPath}" ${itemsArg}`, {
    cwd: standaloneDir,
    stdio: 'pipe',
  });
  console.log(`✅ Successfully created ${zipName} at project root`);
} catch (tarErr) {
  try {
    const { execSync } = require('child_process');
    const psItems = items.map((item) => `'${path.join(standaloneDir, item)}'`).join(',');
    execSync(`powershell -NoProfile -Command "Compress-Archive -Path ${psItems} -DestinationPath '${zipPath}' -Force"`, {
      stdio: 'inherit',
    });
    console.log(`✅ Successfully created ${zipName} using PowerShell Compress-Archive`);
  } catch (psErr) {
    console.error('⚠️ Could not automatically create zip archive:', psErr.message);
  }
}

if (fs.existsSync(zipPath)) {
  try {
    fs.copyFileSync(zipPath, standaloneZipPath);
    // Also keep a copy as standalone.zip for convenience
    fs.copyFileSync(zipPath, path.join(rootDir, 'standalone.zip'));
  } catch { }

  const stats = fs.statSync(zipPath);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`📦 Archive Size: ${sizeMb} MB`);
  console.log(`📍 Archive file: ${zipName}`);
  console.log(`📍 Full path:    ${zipPath}`);
}

console.log(`\n🎉 Standalone package ready! Deploy either by extracting "${zipName}" or copying ".next/standalone" to your IIS directory.`);



