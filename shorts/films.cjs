// Optional standalone export of the same interactive stage with English captions burned in.
const fs = require("node:fs");
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const dir=process.argv[2], n=Number(process.argv[3]);
if (!dir || !Number.isInteger(n) || n<1 || n>10) throw Error("Run node shorts/films.cjs OUTPUT_FOLDER CHAPTER_NUMBER");
const id=String(n).padStart(2,"0"), meta=require("./timing/"+id+".json");
const fps=24, frames=Math.ceil(meta.duration*fps);
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try {
    const page=await browser.newPage();
    const fonts=["anton.woff2","sans.woff2"].map(file=>fs.readFileSync("dist/media/"+file).toString("base64"));
    await page.addScriptTag({path:"dist/cinema/stage.js"});
    await page.evaluate(async({fonts,n,meta})=>{
      for(const [i,src] of fonts.entries()){
        const f=new FontFace(i?"DM":"Anton","url(data:application/octet-stream;base64,"+src+")");
        document.fonts.add(await f.load())
      }
      const canvas=document.createElement("canvas");
      canvas.width=1024;canvas.height=576;
      const pen=canvas.getContext("2d"), paint=makeChapter(canvas,n,meta);
      window.frameAt=t=>{
        const {speech}=paint(t);
        pen.save();pen.setTransform(.8,0,0,.8,0,0);
        pen.font="600 33px DM";
        pen.fillStyle="#020504ee";pen.fillRect(0,603,1280,117);
        pen.fillStyle="#fff";pen.textAlign="center";pen.textBaseline="middle";
        let lines=[""];
        for(const word of speech.split(" ")){
          const next=(lines.at(-1)+" "+word).trim();
          if(pen.measureText(next).width>1210)lines.push(word);
          else lines[lines.length-1]=next;
        }
        lines.forEach((l,i)=>pen.fillText(l,640,662+38*(i-(lines.length-1)/2)));
        pen.restore();
        return canvas.toDataURL("image/jpeg",.93).split(",")[1];
      };
    },{fonts,n,meta});
    const file=dir+"/Chapter-"+id+".mp4";
    const proc=spawn(process.env.FFMPEG||"ffmpeg",[
      "-loglevel","error","-y","-f","image2pipe","-framerate",String(fps),"-vcodec","mjpeg","-i","-",
      "-i","dist/media/episode-"+id+".m4a","-c:v","libx264","-preset","veryfast","-threads","3","-crf","20",
      "-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",file
    ],{stdio:["pipe","inherit","inherit"]});
    const done=once(proc,"close");
    try{
      for(let i=0;i<frames;i+=10){
        const jpgs=await page.evaluate(({i,count,fps})=>Array.from({length:count},(_,j)=>window.frameAt((i+j)/fps)),{i,count:Math.min(10,frames-i),fps});
        for(const jpg of jpgs)if(!proc.stdin.write(Buffer.from(jpg,"base64")))await once(proc.stdin,"drain");
      }
    }finally{proc.stdin.end()}
    if((await done)[0])throw Error("Film export failed");
    console.log(file);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
