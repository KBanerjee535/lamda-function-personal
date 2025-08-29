const fs = require('fs')
const path = require('path')
const esbuild = require('esbuild')

const functionsDir = 'src/api';
const outDir = 'dist';
const entryPoints = fs
  .readdirSync(path.join(__dirname, functionsDir))
  .map((entry) => `${functionsDir}/${entry}/index.ts`)

// Function to copy email template files from each function's source to dist
function copyEmailTemplateToFunctions() {
  const functionsInSrc = fs.readdirSync(path.join(__dirname, functionsDir))
    .filter(dir => fs.statSync(path.join(__dirname, functionsDir, dir)).isDirectory());

  functionsInSrc.forEach(functionDir => {
    const sourceEmailTemplateDir = path.join(__dirname, functionsDir, functionDir, 'emailTemplate');
    
    // Check if this function has an emailTemplate folder
    if (fs.existsSync(sourceEmailTemplateDir)) {
      const targetDir = path.join(__dirname, outDir, functionDir, 'emailTemplate');
      
      // Create target directory if it doesn't exist
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      
      // Copy all files from emailTemplate directory (excluding .DS_Store)
      const files = fs.readdirSync(sourceEmailTemplateDir);
      files.forEach(file => {
        if (file === '.DS_Store') return; // Skip .DS_Store files
        
        const sourcePath = path.join(sourceEmailTemplateDir, file);
        const targetPath = path.join(targetDir, file);
        
        if (fs.statSync(sourcePath).isFile()) {
          fs.copyFileSync(sourcePath, targetPath);
          console.log(`Copied ${file} to ${functionDir}/emailTemplate/`);
        }
      });
      
      // Copy images directory if it exists
      const imagesSourceDir = path.join(sourceEmailTemplateDir, 'images');
      if (fs.existsSync(imagesSourceDir)) {
        const imagesTargetDir = path.join(targetDir, 'images');
        if (!fs.existsSync(imagesTargetDir)) {
          fs.mkdirSync(imagesTargetDir, { recursive: true });
        }
        
        const imageFiles = fs.readdirSync(imagesSourceDir);
        imageFiles.forEach(file => {
          if (file === '.DS_Store') return; // Skip .DS_Store files
          
          const sourcePath = path.join(imagesSourceDir, file);
          const targetPath = path.join(imagesTargetDir, file);
          fs.copyFileSync(sourcePath, targetPath);
          console.log(`Copied image ${file} to ${functionDir}/emailTemplate/images/`);
        });
      }
      
      console.log(`✓ Copied emailTemplate for ${functionDir}`);
    } else {
      console.log(`- No emailTemplate found for ${functionDir}`);
    }
  });
}

esbuild.build({
  entryPoints,
  bundle: true,
  outdir: path.join(__dirname, outDir),
  outbase: functionsDir,
  platform: 'node',
  sourcemap: false,
  minify: true,
  treeShaking: true,
}).then(() => {
  // Copy email template files to each function directory after build
  copyEmailTemplateToFunctions();
}).catch(() => process.exit(1));
