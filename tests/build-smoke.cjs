const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const {decodePortable}=require('../scripts/portable-codec.cjs');
const {gunzipSync}=require('zlib');
(async()=>{
 const root=path.join(__dirname,'..'),raw=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const payload=raw.split('<script id="portable-payload" type="application/octet-stream">')[1].split('</script>')[0];
 const length=Number(raw.match(/\.textContent,(\d+)\)/)[1]);
 const html=gunzipSync(decodePortable(payload,length)).toString('utf8');
 const worldImages=html.split('id="archive-illustrations"')[1].split('</div>')[0];
 for(const [attribute,file]of [['world-overview','world-overview'],['greenstoa','world-greenstoa'],['zerdia','world-zerdia'],['demon-king','world-demon-king'],['zer-alliance','world-zer-alliance']]){
  const encoded=worldImages.match(new RegExp('data-'+attribute+'-src="data:image/webp;base64,([^" ]+)"'))[1];
  assert.deepEqual(Buffer.from(encoded,'base64'),fs.readFileSync(path.join(root,'assets',file+'.webp')));
 }
 for(const [attribute,file]of [['mother-tree','world-mother-tree'],['high-elf','world-high-elf'],['half-elf','world-half-elf'],['wood-elf','world-wood-elf'],['peace','world-peace'],['crisis','world-crisis'],['investigation-lucy','world-investigation-lucy'],['investigation-greenstoa','world-investigation-greenstoa'],['races-overview','world-races-overview'],['race-beast','world-race-beast'],['race-demon','world-race-demon'],['race-monster','world-race-monster'],['race-human','world-race-human']]){
  assert.ok(worldImages.includes('data-'+attribute+'-src="assets/'+file+'.webp"'));
 }
 const companions=JSON.parse(fs.readFileSync(path.join(root,'scripts/offline-assets.json'),'utf8'));
 assert.equal(new Set(companions).size,companions.length);
 for(const name of ['leaders','hall','inn','east','west','south','north','market','scout']){
  const file='assets/world-administration-'+name+'.webp';
  assert.ok(companions.includes(file));
  assert.ok(worldImages.includes('data-administration-'+name+'-src="'+file+'"'));
 }
 for(const name of ['guild','iris','wolhwa','yeomroehyeol']){
  const file='assets/world-external-'+name+'.webp';
  assert.ok(companions.includes(file));
  assert.ok(worldImages.includes('data-external-'+name+'-src="'+file+'"'));
 }
 for(const file of companions){assert.ok(fs.existsSync(path.join(root,file)));assert.ok(html.includes(file));}
 for(let chapter=1;chapter<=9;chapter++){
  const file='assets/opening-'+String(chapter).padStart(2,'0')+'.webp';
  assert.ok(html.includes('data-chapter'+chapter+'-src="'+file+'"'));
  assert.ok(companions.includes(file));
 }
 assert.ok(html.includes('data-iboria-src="assets/ld-iboria.webp"'));
 for(const attr of ['lucy','hanari','aina','munia','tobi','arda','jangwi','muirshu']) {
  const encoded=html.match(new RegExp('data-'+attr+'-src="data:image/webp;base64,([^" ]+)"'))[1];
  assert.deepEqual(Buffer.from(encoded,'base64'),fs.readFileSync(path.join(root,'assets/ld-'+attr+'.webp')));
 }
 for(const [attr,file]of [['kania','ld-kania.webp'],['sd-kania','sd-kania.webp'],['guide-kania','guide-kania.webp'],['girus','ld-girus.webp'],['sd-girus','sd-girus.webp']]) {
  assert.ok(html.includes('data-'+attr+'-src="assets/'+file+'"'));
  assert.ok(companions.includes('assets/'+file));
 }
 const reactions=html.split('id="relationship-reactions"')[1].split('</div>')[0];
 assert.ok(reactions.includes('data-kania-src="assets/reaction-kania.webp"'));
 assert.ok(companions.includes('assets/reaction-kania.webp'));
 for(const id of ['godric','girus','bord','aiherde']){const file='assets/reaction-'+id+'.webp';assert.ok(reactions.includes('data-'+id+'-src="'+file+'"'));assert.ok(companions.includes(file));}
 for(const id of ['henia','helen','aran','remu','elena']){
  const encoded=reactions.match(new RegExp('data-'+id+'-src="data:image/webp;base64,([^" ]+)"'))[1];
  assert.deepEqual(Buffer.from(encoded,'base64'),fs.readFileSync(path.join(root,'assets/reaction-'+id+'.webp')));
 }
 const ardaField=html.match(/data-sd-arda-src="data:image\/webp;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(ardaField,'base64'),fs.readFileSync(path.join(root,'assets/sd-arda.webp')));
 const jangwiField=html.match(/data-sd-jangwi-src="data:image\/webp;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(jangwiField,'base64'),fs.readFileSync(path.join(root,'assets/sd-jangwi.webp')));
 const muirshuField=html.match(/data-sd-muirshu-src="data:image\/webp;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(muirshuField,'base64'),fs.readFileSync(path.join(root,'assets/sd-muirshu.webp')));
 for(const [attr,file]of [['cast','ld-hero.webp'],['sd-rogue','sd-rogue.webp']]) {
  const encoded=html.match(new RegExp('data-'+attr+'-src="data:image/webp;base64,([^" ]+)"'))[1];
  assert.deepEqual(Buffer.from(encoded,'base64'),fs.readFileSync(path.join(root,'assets',file)));
 }
 const opening=html.match(/id="opening-music" src="data:audio\/mpeg;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(opening,'base64'),fs.readFileSync(path.join(root,'assets/audio/pixel-memories.mp3')));
 const battle=html.match(/id="battle-music" src="data:audio\/mpeg;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(battle,'base64'),fs.readFileSync(path.join(root,'assets/audio/makai-toppa-sen.mp3')));
 const sceneMusic=html.match(/id="scene-music" src="data:audio\/mpeg;base64,([^" ]+)"/)[1];
 assert.deepEqual(Buffer.from(sceneMusic,'base64'),fs.readFileSync(path.join(root,'assets/audio/sneaky-conversations.mp3')));
 for(const number of [1,2,3,4,5,6,7,8,10])assert.ok(html.includes('data-web'+number+'-src="assets/webtoon/web'+number+(number===10?'.png':'.webp')+'"'));
 assert.ok(Buffer.byteLength(raw)<100*1024**2);console.log('PASS portable payload: active portrait sheets and original opening music byte-identical, below 100 MiB');
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 try {
 for(const url of [process.env.TEST_PORTABLE_URL||pathToFileURL(path.join(root,'index.html')).href,process.env.TEST_COMPACT_URL||'http://127.0.0.1:8000/dist-cloudflare-compact/']) {
  const context=await browser.newContext(),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url,{waitUntil:'load',timeout:120000});
  await page.waitForFunction(()=>typeof guildGame!=='undefined'&&!document.documentElement.classList.contains('is-loading'),{},{timeout:120000});
  await page.evaluate(()=>guildGame.ready);
  assert.equal(await page.evaluate(()=>document.querySelector('#greenstoa-music').src===document.querySelector('#opening-music').src),true);
  await page.evaluate(async()=>{document.querySelector('#title-screen').hidden=true;await guildGame.start('여행자',()=>{});guildGame.unlock();});
  assert.equal(await page.locator('#dialogue-portrait').getAttribute('data-character'),'lucy');
  assert.deepEqual(errors,[]);console.log('PASS loaded original opening and all game assets: '+url);
  await context.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
