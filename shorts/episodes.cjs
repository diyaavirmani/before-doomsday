const fs=require("node:fs");
const path=require("node:path");
const directory=path.join(__dirname,"../dist");
const data=Array.from({length:10},(_,i)=>require("./timing/"+String(i+1).padStart(2,"0")+".json"));
fs.writeFileSync(path.join(directory,"episodes.js"),"window.episodes = "+JSON.stringify(data)+";\n");
const runtime=["art","actors","actions","shots","chapters"].map(n=>fs.readFileSync(path.join(__dirname,n+".js"),"utf8")).join("\n");
fs.mkdirSync(path.join(directory,"cinema"),{recursive:true});
fs.writeFileSync(path.join(directory,"cinema","stage.js"),"// Generated with node shorts/episodes.cjs\n(()=>{\n"+runtime+"\nwindow.makeChapter=makeChapter;\n})();\n");
console.log(data.map(e=>e.duration).reduce((a,b)=>a+b), "seconds");
