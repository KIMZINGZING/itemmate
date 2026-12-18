// 시작점: 받아둔 새 버전이 있으면 그것을, 없으면 설치된 버전을 실행
const { app } = require('electron'), path = require('path');
if (!app.isPackaged && process.env.USER_DIR) app.setPath('userData', process.env.USER_DIR);
const shell = require('../package.json').version;
global.ITEMMATE_SHELL = shell;
const pick = app.isPackaged || process.env.TEST_UPDATE ? require('./updater.js').choose(app, shell) : null;
try { if (!pick) throw 0; require(path.join(pick.file, 'src', 'main.js')); } catch (e) { if (pick) console.error('new version failed', e); if (!global.ITEMMATE_UP) require('./main.js'); }
