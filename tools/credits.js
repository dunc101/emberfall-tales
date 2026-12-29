const fs=require('fs'),path=require('path');
function parse(t){const rows=[];let i=0,row=[],f='',q=false;for(;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){row.push(f);f=''}else if(c=='\n'){row.push(f);rows.push(row);row=[];f=''}else if(c!='\r')f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows}
const rows=parse(fs.readFileSync(process.argv[2],'utf8')),by={};rows.slice(1).forEach(r=>by[r[0]]=r);
const used=[];(function w(d){fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name);e.isDirectory()?w(p):used.push(p.replace(/\\/g,'/').replace('assets/lpc/',''))})})('assets/lpc');
const A=new Set(),Lc=new Set(),U=new Set(),ex=[['filename','notes','authors','licenses','urls']],miss=[];
used.forEach(u=>{const r=by[u]||by[u.replace(/\/[^\/]+\.png$/,'.png')];if(!r){miss.push(u);return}ex.push(r);r[2].split(',').forEach(x=>A.add(x.trim()));r[3].split(',').forEach(x=>Lc.add(x.trim()));r[4].split(',').forEach(x=>U.add(x.trim()))});
const csv=ex.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
fs.writeFileSync('assets/lpc/CREDITS-lpc.csv',csv);
fs.writeFileSync('tools/credits.json',JSON.stringify({authors:[...A].filter(Boolean).sort(),licenses:[...Lc].sort(),urls:[...U].filter(Boolean).sort(),missing:miss}));
console.log(used.length,'files',A.size,'authors',[...Lc],'missing',miss.length);miss.slice(0,10).forEach(m=>console.log(m));
