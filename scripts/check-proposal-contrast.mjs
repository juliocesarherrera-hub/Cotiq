import assert from 'node:assert/strict';
const luminance=hex=>{const c=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;};
for(const [foreground,background,min]of [['21372c','ffffff',4.5],['566b5d','f2f4f0',4.5],['566b5d','ffffff',4.5],['ffffff','087348',4.5],['173c2b','e0eadf',4.5],['566b5d','e0eadf',4.5],['d9e5dc','173c2b',4.5],['708879','ffffff',3],['754a13','fff4db',4.5],['842d26','fff2ed',4.5],['17603c','f2f4f0',4.5],['0b5e37','edf4e8',4.5],['395942','e0eadf',4.5],['43594a','ffffff',4.5],['526c58','ffffff',4.5],['708879','e0eadf',3],['708879','f2f4f0',3],['294b35','f2f4f0',4.5]]){
 const a=luminance(foreground),b=luminance(background),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);assert.ok(ratio>=min);console.log(`${foreground}/${background} ${ratio.toFixed(2)} PASS`);
}
