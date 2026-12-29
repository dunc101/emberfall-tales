/* Secret and privacy scan. Run before EVERY commit and push: node tools/scan-secrets.js
   This repository is public. It checks tracked, staged and new files for credentials, key/env files,
   personal data and local absolute paths. Exit code 1 means do not commit. */
var cp = require('child_process'), fs = require('fs');
function sh(a) { try { return cp.execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return ''; } }
var files = {}; ['ls-files', 'ls-files -o --exclude-standard', 'diff --cached --name-only'].forEach(function (c) { sh(c.split(' ')).split(/\r?\n/).forEach(function (f) { if (f) files[f] = 1; }); });
var BIN = /\.(png|gif|jpg|jpeg|ico|webp|mp4|woff2?)$/i, SELF = /(^|\/)scan-secrets\.js$/;
var NAMES = /(^|\/)(\.env(\..*)?|id_rsa.*|id_ed25519.*|credentials.*|secrets.*|.*\.(pem|key|p12|pfx|log))$/i;
var PAT = [
  ['AWS access key', /AKIA[0-9A-Z]{16}/], ['GitHub token', /gh[pousr]_[A-Za-z0-9]{20,}/], ['GitHub fine-grained token', /github_pat_[A-Za-z0-9_]{20,}/], ['API key (sk-)', /\bsk-[A-Za-z0-9]{20,}/],
  ['Google API key', /AIza[0-9A-Za-z_-]{30,}/], ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/], ['Slack token', /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ['password assignment', /(password|passwd|pwd|secret|api[_-]?key|token)\s*[:=]\s*['"][^'"\s]{6,}['"]/i], ['bearer token', /Bearer\s+[A-Za-z0-9._-]{20,}/],
  ['cookie / session', /(set-cookie|cookie:)\s*\S{12,}/i], ['Windows user path', /[A-Za-z]:[\\/]+Users[\\/]/], ['unix home path', /\/(home|Users)\/[A-Za-z0-9._-]+\//], ['personal name / local tool path', /dunc1|duncantech|KIROCREW|kiro[\\/]crew/i]
];
var bad = [], n = 0;
Object.keys(files).forEach(function (f) {
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return; n++;
  if (NAMES.test(f)) { bad.push(f + ': secret-looking file name'); return; }
  if (BIN.test(f) || SELF.test(f)) return;
  var t = fs.readFileSync(f, 'utf8'); if (t.length > 3e6) return;
  PAT.forEach(function (p) { var m = p[1].exec(t); if (m) bad.push(f + ': ' + p[0] + ' -> ' + m[0].slice(0, 40)); });
});
if (bad.length) { console.log('SECRET SCAN FAILED (' + n + ' files):\n' + bad.join('\n')); process.exit(1); }
console.log('secret scan: clean (' + n + ' files checked)');
