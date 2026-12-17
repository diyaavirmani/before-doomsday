// Build only the small previews in the chapter rail. Reader art stays full size.
const fs = require("node:fs");
const {execFileSync}=require("node:child_process");
const {join}=require("node:path");
process.chdir(join(__dirname,"../dist"));
global.window=global;
for(const name of ["early","worlds","finale","clips","guide"])require("../dist/"+name+".js");
fs.mkdirSync("media/covers",{recursive:true});
for(const {cover} of window.guide){
  execFileSync(process.env.FFMPEG||"ffmpeg",[
    "-loglevel","error","-y","-i","media/"+cover+".webp","-frames:v","1",
    "-vf","scale=w='min(512,iw)':h=-2:flags=lanczos","-c:v","libwebp","-quality","78",
    "media/covers/"+cover+".webp"
  ]);
}
