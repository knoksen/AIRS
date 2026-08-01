import path from 'path';
import fs from 'fs/promises';
import packager from 'electron-packager';
import { createWindowsInstaller } from 'electron-winstaller';

const projectDir = process.cwd();
const outputDir = path.join(projectDir, 'release');
const unpackDir = path.join(outputDir, 'win-unpacked');
const installerDir = path.join(outputDir, 'installer');
const iconPath = path.join(projectDir, 'assets', 'icon.ico');
const packageJsonPath = path.join(projectDir, 'package.json');

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readPackageVersion() {
  const content = await fs.readFile(packageJsonPath, 'utf8');
  const json = JSON.parse(content);
  return json.version || '0.0.0';
}

async function run() {
  const version = await readPackageVersion();
  const setupExe = `AIRS-Setup-${version}.exe`;

  console.log('Cleaning release output directories...');
  await fs.rm(unpackDir, { recursive: true, force: true });
  await fs.rm(installerDir, { recursive: true, force: true });
  await fs.mkdir(outputDir, { recursive: true });

  console.log(`Packaging Electron app to ${unpackDir}...`);
  const packages = await packager({
    dir: projectDir,
    out: outputDir,
    overwrite: true,
    platform: 'win32',
    arch: ['x64'],
    icon: (await exists(iconPath)) ? iconPath : undefined,
    name: 'AIRS',
    appBundleId: 'com.knoksen.airs',
    appVersion: version,
    executableName: 'AIRS',
    asar: false,
    prune: true,
    win32metadata: {
      CompanyName: 'AIRS',
      FileDescription: 'A desktop wrapper for the AIRS app',
      OriginalFilename: 'AIRS.exe',
      ProductName: 'AIRS',
    },
    ignore: [/^\/release($|\/)/, /^\/\.git($|\/)/],
  });

  if (!packages.length) {
    throw new Error('electron-packager produced no output packages.');
  }

  const appDirectory = packages[0];
  console.log(`Packaged app at ${appDirectory}`);

  console.log(`Creating Windows installer in ${installerDir}...`);
  await fs.mkdir(installerDir, { recursive: true });

  await createWindowsInstaller({
    appDirectory,
    outputDirectory: installerDir,
    authors: 'AIRS',
    exe: 'AIRS.exe',
    setupExe,
    noMsi: true,
    title: 'AIRS',
    description: 'A desktop wrapper for the AIRS app',
    setupIcon: (await exists(iconPath)) ? iconPath : undefined,
  });

  console.log(`Installer created at ${installerDir}`);
}

run().catch((error) => {
  console.error('Desktop packaging failed:', error);
  process.exit(1);
});
