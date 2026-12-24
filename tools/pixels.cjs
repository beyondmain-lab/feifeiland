// 海岛和相册共用的离线像素画布。-1 表示透明，其他值为 RGB 整数。
const zlib = require('node:zlib')
const {abs, floor, round, sqrt, max, min} = Math
let target
function draw(w,h,fn) {
  const prev = target
  target = {w,h,p:new Int32Array(w*h).fill(-1)}
  fn()
  const result = target
  target = prev
  return result
}
function rect(x,y,w,h,c) {
  x=round(x); y=round(y)
  if (x>=target.w || x+w<=0) return
  for(let j=max(0,y);j<min(target.h,y+h);j++)
    target.p.fill(c,j*target.w+max(0,x),j*target.w+min(target.w,x+w))
}
const dot=(x,y,c)=>rect(x,y,1,1,c)
function line(x,y,u,v,c,w=1) {
  const n=max(abs(v-y),abs(u-x),1)
  for(let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)
}
function path(points,c,w=1) {
  for(let i=2;i<points.length;i+=2) line(...points.slice(i-2,i+2),c,w)
}
function oval(x,y,w,h,c) {
  for(let j=-h;j<=h;j++) {
    const d=floor((w+.3)*sqrt(1-(j/(h+.35))**2))
    rect(x-d,y+j,2*d+1,1,c)
  }
}
function box(x,y,w,h,c,border=0x192943) {
  rect(x+1,y,w-2,h,border); rect(x,y+1,w,h-2,border)
  rect(x+1,y+1,w-2,h-2,c)
}
function put(img,x,y,flip=false) {
  img.p.forEach((c,i)=>{ if(c>=0) dot(x+(flip?img.w-1-i%img.w:i%img.w),y+floor(i/img.w),c) })
}
// RGBA，最近邻显示。文件完全由上面的像素网格生成。
function uint(n) {
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(type,bytes) {
  const raw=Buffer.concat([Buffer.from(type),bytes])
  let v=-1
  for(const u of raw) {
    v^=u
    for(let j=0;j<8;j++) v=(v>>>1)^((v&1)?0xedb88320:0)
  }
  return Buffer.concat([uint(bytes.length),raw,uint((v^-1)>>>0)])
}
function png(img) {
  const {w,h,p}=img, rows=Buffer.alloc(h*(w*4+1))
  p.forEach((c,i)=>{if(c>=0) rows.writeUInt32BE(c*256+255,4*i+1+floor(i/w))})
  const file=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([uint(w),uint(h),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',zlib.deflateSync(rows)),chunk('IEND',Buffer.alloc(0))])
  return file
}

module.exports = {draw, rect, dot, line, path, oval, box, put, png, pngChunk:chunk}
