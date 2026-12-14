import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const title = args[0];
const tag = args.slice(1).join(' ').trim();

if (!title) {
  console.error('Usage: node create-new-blog.js <title> [tag]');
  process.exit(1);
}

const rootDir = import.meta.dirname;

// 1. git pull
execSync('git pull', { cwd: rootDir, stdio: 'inherit' });

// 2. ./src/content/blog/ に YYMMDD でフォルダ作成
const now = new Date();
const yyyy = String(now.getFullYear());
const yy = yyyy.slice(-2);
const mm = String(now.getMonth() + 1).padStart(2, '0');
const dd = String(now.getDate()).padStart(2, '0');
const yymmdd = `${yy}${mm}${dd}`;
const dateStr = `${yyyy}-${mm}-${dd}`;

const blogDir = path.join(rootDir, 'src', 'content', 'blog', yymmdd);
fs.mkdirSync(blogDir, { recursive: true });

// 3. {title}.md のパスを作成
const filePath = path.join(blogDir, `${title}.md`);

if (!fs.existsSync(filePath)) {
  // 4. 所定のテキストを入力しておく
  let content = [
    '---',
    'title: ',
    `date: ${dateStr}`,
    'tags: Blog, kintone, Linux, Web, IT, Life, Gadget, Book, MU, Diary',
    'eyecatch: ',
    'eyecatchEmoji: ',
    'description: ',
    '---',
    '',
    'こんにちは、だいちゃんです。',
    '',
    '![](/{image_file_name})',
    '',
  ].join('\n');

  // 5. 引数 tag の指定があれば、特定行をその内容で置換
  if (tag) {
    content = content.replace(/^tags: .*$/m, `tags: ${tag}`);
  }

  fs.writeFileSync(filePath, content, 'utf8');
} else {
  console.log(`Already exists: ${filePath}`);
}

// 6. nvim で作成したファイルを開く
spawnSync('nvim', [filePath], { stdio: 'inherit' });
