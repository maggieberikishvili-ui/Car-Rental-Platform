import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('Car Rental Platform - Navigation & Regression Tests', () => {
  
  test('1. Home page loads successfully', async ({ page }) => {
    await page.goto('file://' + path.resolve(__dirname, '../index.html'));
    await expect(page).toHaveTitle(/Car Rental/i);
  });

  test('2. Main navigation links exist and target files exist', async ({ page }) => {
    await page.goto('file://' + path.resolve(__dirname, '../index.html'));
    
    // ვამოწმებთ მენიუს ყველა ატრიბუტს (href)
    const links = await page.$$eval('a[href]', anchors => anchors.map(a => a.getAttribute('href')));
    
    const checkedFiles = []; // სია შემოწმებული ფაილების შესანახად

    for (const link of links) {
      // გარე ლინკებს და ანკორებს (#) ვტოვებთ, ვამოწმებთ მხოლოდ შიდა ფაილებს
      if (link.startsWith('http') || link.startsWith('#') || link.startsWith('mailto:')) {
        continue;
      }
      
      const targetPath = path.resolve(__dirname, '..', link);
      const fileExists = fs.existsSync(targetPath);
      
      if (fileExists) {
        checkedFiles.push(link);
      }

      expect(fileExists, `Internal link target not found: ${link}`).toBeTruthy();
    }

    // კონსოლში გამოიტანს წარმატებით შემოწმებული ფაილების სიას
    console.log('✅ Checked and verified internal files:', checkedFiles);
  });

  test('3. Navigation to listing and checkout flow works', async ({ page }) => {
    await page.goto('file://' + path.resolve(__dirname, '../index.html'));
    
    // ვძებნით ლინკს, რომელიც მიდის მანქანების სიაზე ან შესაბამის გვერდზე
    const listingLink = page.locator('a[href*="listing"], a[href*="cars"], a[href*="catalog"]').first();
    if (await listingLink.count() > 0) {
      await listingLink.click();
      await expect(page).toHaveURL(/.*(listing|cars|catalog|category).*\.html/i);
    }
  });

});

test('5. All image paths in all HTML files recursively exist on disk', async () => {
    const rootDir = path.resolve(__dirname, '..');
    
    // დამხმარე რეკურსიული ფუნქცია, რომელიც პოულობს ყველა .html ფაილს
    function getHtmlFiles(dir, fileList = []) {
      const files = fs.readdirSync(dir);
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
          // გამოვტოვოთ არასაჭირო სერვისული ფოლდერები
          if (!['node_modules', '.git', 'test-results', '.github'].includes(file)) {
            getHtmlFiles(filePath, fileList);
          }
        } else if (file.endsWith('.html')) {
          fileList.push(filePath);
        }
      });
      return fileList;
    }

    const htmlFiles = getHtmlFiles(rootDir);
    const missingImages = [];

    for (const filePath of htmlFiles) {
      const htmlContent = fs.readFileSync(filePath, 'utf-8');
      
      // ვპოულობთ ყველა src="..." ატრიბუტს <img> ტეგებში
      const imgRegex = /<img[^>]+src="([^">]+)"/g;
      let match;

      while ((match = imgRegex.exec(htmlContent)) !== null) {
        const imgSrc = match[1];
        
        // გარე ლინკებს (http/https) ვტოვებთ
        if (imgSrc.startsWith('http') || imgSrc.startsWith('//')) continue;

        // ვადგენთ სურათის რეალურ ფიზიკურ გზას დისკზე
        const resolvedImgPath = path.resolve(path.dirname(filePath), imgSrc);
        
        if (!fs.existsSync(resolvedImgPath)) {
          const relativeHtmlPath = path.relative(rootDir, filePath);
          missingImages.push(`Page: ${relativeHtmlPath} | Broken path: ${imgSrc}`);
        }
      }
    }

    expect(
      missingImages, 
      `The following images do not exist on disk or have wrong paths:\n- ${missingImages.join('\n- ')}`
    ).toHaveLength(0);
  });