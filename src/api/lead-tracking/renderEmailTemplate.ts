import fs from 'fs';
import path from 'path';
import handlebars from 'handlebars';

export function renderEmailTemplate(data: Record<string, any>) {
  // For Lambda environment, try multiple possible paths
  const possiblePaths = [
    path.join(__dirname, 'emailTemplate/index.hbs'),       // Same directory (Lambda bundled)
    path.join(__dirname, '../emailTemplate/index.hbs'),    // Local development
    path.join(process.cwd(), 'emailTemplate/index.hbs'),   // Lambda runtime current directory
    '/var/task/emailTemplate/index.hbs',                   // Lambda absolute path
  ];
  
  let templateSource: string | undefined;
  let templatePath: string | undefined;
  
  for (const testPath of possiblePaths) {
    try {
      if (fs.existsSync(testPath)) {
        templateSource = fs.readFileSync(testPath, 'utf8');
        templatePath = testPath;
        break;
      }
    } catch (error) {
      // Continue to next path
    }
  }
  
  if (!templatePath || !templateSource) {
    throw new Error(`Email template not found. Searched paths: ${possiblePaths.join(', ')}`);
  }
  
  const template = handlebars.compile(templateSource);
  return template(data);
}
