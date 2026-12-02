// 列出尚未翻译的界面英文。用法：node scripts/zh-extract-strings.js "$PWD" 输出.json
const fs=require('fs'),path=require('path');
const root=process.argv[2];
const {parse}=require(require.resolve('@babel/parser',{paths:[root]}));
const traverse=null;
const PROPS=/^(label|title|placeholder|description|desc|text|tooltip|content|subtitle|heading|message|confirmText|cancelText|hint|helpText|aria-label|name|emptyText|buttonText)$/;
const out=new Map();
const add=(s,f)=>{s=s.replace(/\s+/g,' ').trim(); if(!/[A-Za-z]{2}/.test(s)||s.length>300)return; if(!/^[A-Z"'(]/.test(s)&&!/ /.test(s))return; if(/^[a-z0-9_\-.:/]+$/.test(s))return; if(!out.has(s))out.set(s,f)};
function walk(n,f,inJsx){ if(!n||typeof n.type!=='string')return;
 if(n.type==='JSXText')add(n.value,f);
 if(n.type==='JSXAttribute'&&PROPS.test(n.name.name)&&n.value?.type==='StringLiteral')add(n.value.value,f);
 if(n.type==='ObjectProperty'&&PROPS.test(n.key.name||n.key.value)&&n.value.type==='StringLiteral'&&(n.key.name!=='name'))add(n.value.value,f);
 if(n.type==='JSXExpressionContainer'){const v=(x)=>{if(!x)return;if(x.type==='StringLiteral')add(x.value,f);if(x.type==='ConditionalExpression'){v(x.consequent);v(x.alternate)}if(x.type==='LogicalExpression')v(x.right)};if(inJsx)v(n.expression)}
 for(const k in n){const c=n[k]; if(k==='loc')continue; const ij=n.type==='JSXElement'||n.type==='JSXFragment'; if(Array.isArray(c))c.forEach(x=>walk(x,f,ij)); else if(c&&typeof c.type==='string')walk(c,f,ij);} }
(function dir(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()){if(!/test-utils|i18n/.test(e.name))dir(p)} else if(/\.jsx?$/.test(e.name)&&!/spec|test|StyledWrapper|stories/.test(e.name)){try{walk(parse(fs.readFileSync(p,'utf8'),{sourceType:'module',plugins:['jsx']}),path.relative(root+'/packages/bruno-app/src',p))}catch(err){console.error('skip',p)}}}})(root+'/packages/bruno-app/src');
const dict=fs.readFileSync(root+'/packages/bruno-app/src/i18n-zh/dict.js','utf8');
const have=new Function(dict.replace('export default dict;','return dict;'))();
const rest=[...out].filter(([s])=>!(s in have));
fs.writeFileSync(process.argv[3],JSON.stringify(rest));
const g={};for(const [,f] of rest){const k=f.split('/').slice(0,2).join('/');g[k]=(g[k]||0)+1}
console.log('total',rest.length,'chars',rest.reduce((a,[s])=>a+s.length,0));console.log(Object.entries(g).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join('\n'));
