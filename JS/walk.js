// A steady, waist-up tracking shot. The portrait never changes anatomy or pose.
const kaniaWalk = (() => {
  const cache=new WeakMap(), PERIOD=1.12;
  function prepare(image){
    if(cache.has(image))return cache.get(image);
    const original=pixelAtlases.make(image,2,2).frames[1].art,
      body=document.createElement('canvas');body.width=original.width;body.height=original.height;
    body.getContext('2d').drawImage(original,0,0);
    const portrait={body,scale:.72,x:230-490*.72,y:34,period:PERIOD};
    cache.set(image,portrait);return portrait;
  }
  function pose(seconds,moving=true){
    const angle=moving?seconds/PERIOD*Math.PI*2:0;
    return {x:moving?Math.sin(angle)*.45:0,y:moving?Math.cos(angle*2)*1.15:0,roll:0};
  }
  function draw(ctx,portrait,seconds,x=0,y=58,moving=true){
    const p=pose(seconds,moving);
    ctx.save();ctx.imageSmoothingEnabled=false;
    // Align the final image to backing pixels; tiny rotations make pixel faces shimmer.
    const m=ctx.getTransform(),
      left=(Math.round((x+portrait.x+p.x)*m.a+m.e)-m.e)/m.a,
      top=(Math.round((y+portrait.y+p.y)*m.d+m.f)-m.f)/m.d;
    ctx.drawImage(portrait.body,left,top,portrait.body.width*portrait.scale,portrait.body.height*portrait.scale);
    ctx.restore();
    return {frame:Math.floor(((seconds/PERIOD)%1+1)%1*60),pose:p};
  }
  return {prepare,draw,pose,period:PERIOD};
})();
