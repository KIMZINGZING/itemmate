// 새 버전 올리기: node tools/release.mjs 1.2.1 "바뀐 점 한 줄" ["바뀐 점 두 번째"]
// 먼저 한 번: npm i --no-save @electron/asar
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '..'), [ver, ...notes] = process.argv.slice(2);
const num = (v) => v.split('.').reduce((a, b) => a * 1000 + +b, 0);
if (!/^\d+\.\d+\.\d+$/.test(ver || '') || !notes.length) throw new Error('사용법: node tools/release.mjs 1.2.1 "바뀐 점"');
const uj = path.join(root, 'update.json'), old = fs.existsSync(uj) ? JSON.parse(fs.readFileSync(uj, 'utf8')) : null;
if (old && num(ver) <= num(old.version)) throw new Error(`버전은 ${old.version}보다 커야 해요`);
const asar = await import(process.env.ASAR || createRequire(import.meta.url).resolve('@electron/asar'));
const pj = path.join(root, 'app/package.json'), pkg = JSON.parse(fs.readFileSync(pj, 'utf8')); pkg.version = ver; fs.writeFileSync(pj, JSON.stringify(pkg, null, 1) + '\n');
const tmp = fs.mkdtempSync(path.join(root, '.pack-')), file = `ItemMate-${ver}.asar`;
fs.cpSync(path.join(root, 'app/src'), path.join(tmp, 'src'), { recursive: true }); fs.copyFileSync(pj, path.join(tmp, 'package.json'));
await (asar.default?.createPackage || asar.createPackage)(tmp, path.join(root, file)); fs.rmSync(tmp, { recursive: true });
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
fs.writeFileSync(uj, JSON.stringify({ version: ver, file, sha256, minShell: old?.minShell || '1.1.0', notes }, null, 1) + '\n');
for (const f of fs.readdirSync(root)) if (/^ItemMate-.*\.asar$/.test(f) && f !== file && f !== old?.file) fs.unlinkSync(path.join(root, f)); // 바로 전 버전까지만 남김
console.log(`${ver} 준비 완료. 커밋해서 main에 올리면 몇 분 뒤부터 업데이트돼요.`);
