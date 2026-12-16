import { useId } from 'react';
import { items } from './catalogue';
import type { Target } from './catalogue';

const ellipse = (x: number,y: number,rx: number,ry: number) => `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 -${rx*2} 0Z`;
const breadShapes: Record<string,[string,string,string]> = {
  reg:[ellipse(50,49,44,40),'#f5cb91','#bf7437'],
  mac:[ellipse(50,49,46,42),'#eec18a','#b9783e'],
  royal:[ellipse(50,49,47,38),'#f0c283','#b47538'],
  '280bun':['M10 22Q14 15 28 16L84 17Q92 20 94 32L94 65Q91 76 80 78L23 80Q10 79 7 67L6 36Q5 26 10 22Z','#f1ce99','#b78a5a'],
  cboBun:['M6 48Q6 21 29 18L72 18Q94 21 94 46Q96 69 75 78L26 78Q5 73 6 48Z','#f4bd80','#b56c37'],
  arch:[ellipse(50,49,48,41),'#e9b879','#a35c2e'],
  muffin:['M9 34Q13 16 32 12Q58 6 75 15Q91 21 93 47Q93 69 78 80Q60 90 34 85Q15 84 8 66Q3 50 9 34Z','#e7c393','#a57549'],
  wrapSmall:[ellipse(50,49,47,45),'#f8e9c7','#c6a579'],
  wrapLarge:[ellipse(50,49,49,47),'#f7e6be','#bfa077'],
  onionBun:[ellipse(50,49,45,38),'#e7c48f','#ae7c48'],
  baoBun:[ellipse(50,49,44,40),'#f8f2df','#cfc8ad'],
  croqueBun:['M12 18L85 17L90 82L13 82Z','#eac899','#ad7844'],
};
const meatShapes: Record<string,string> = {
  beef:'M7 46Q4 33 17 26L26 19Q39 13 53 16Q66 13 79 20L88 26Q98 35 94 53Q94 66 83 70Q73 80 54 80Q37 84 26 77Q12 76 7 62Z',
  chicken:'M10 51Q11 39 22 29Q30 19 43 23Q55 13 67 21Q73 21 84 31Q95 37 94 49Q86 68 78 69Q68 82 44 79Q25 86 13 71Q7 64 10 51Z',
  fish:'M11 28Q14 22 22 22L82 22Q90 23 91 30L96 66Q95 74 87 76L14 76Q6 73 6 65Z',
  nugget:'M17 51Q12 37 25 29Q41 21 54 28Q74 22 82 38Q96 52 83 66Q77 75 66 72Q55 81 42 73Q25 76 17 62Z',
  delight:'M10 55Q6 43 17 38Q29 36 42 28Q62 19 78 29Q95 35 91 49Q90 56 77 57Q59 61 47 69Q25 78 14 67Z',
};
const sauceColors: Record<string,[string,string]> = {
  ketchup:['#d64830','#922519'],mustard:['#f8cb45','#b38420'],ranch:['#fff1d2','#c6bd95'],
  macSauce:['#f4bd70','#c58b4f'], chickenSauce:['#faf2d7','#cdc3a6'], deluxe:['#ead395','#b79c62'],
  tasty:['#e4bc75','#a87640'], cboSauce:['#efe2ad','#c5a770'], filetSauce:['#f5eccb','#a9a77a'],
  extreme:['#e9a458','#ad6839'],
  beaufortSauce:['#eee0ab','#baad6c'],soySauce:['#905c35','#533d2a'],
  cheddarSauce:['#ffce54','#da912a'],wrapSauce:['#f7e5cd','#c9aa8d'],
  mayo:['#f5f0d7','#d6c6a9'],mapleSauce:['#e4be8b','#b78042'],archSauce:['#e8c077','#c39854'],
  butter:['#fff0aa','#cbb46c'],
};
function grain(seed: number) {
  const values = [];
  let s = seed;
  for(let i=0;i<130;i++) {
    s = (1664525*s + 1013904223) >>> 0;
    const x = s / 4294967296 * 100;
    s = (1664525*s + 1013904223) >>> 0;
    values.push([x,s / 4294967296 * 100,0.28 + (s % 19)/10]);
  }
  return values;
}
const crumbs = grain(1308);
const leaves = grain(8214).slice(0,27);
const cheeses: Record<string,[string,string]> = {cheddar:['#ffd05e','#efa52b'],gouda:['#f8db93','#cbab63'],emmental:['#fff0ad','#d7bd75'],raclette:['#f3de9b','#c9a767'],beaufort:['#eedca8','#bea36a']};

export function Food({id, half, expanded = false, halfSlice = false}: {id:string; half?: Target; expanded?: boolean; halfSlice?: boolean}) {
  const key = useId();
  const g = key + 'g', c = key + 'c';
  const art = items[id]?.art ?? id;
  const bread = breadShapes[art], meat = meatShapes[art], sauce = sauceColors[art], cheese = cheeses[art];
  const stroke = '#49342a';
  let drawing;
  if (bread || meat) {
    const [path, light, dark] = bread ?? [meat, art === 'beef' ? '#855842' : '#e8a447', art === 'beef' ? '#38251e' : '#9a551e'];
    const crown = bread && !expanded && ['mac','royal','arch','cboBun'].includes(art);
    const macOpen = art === 'mac' && expanded;
    drawing = <>
      <defs><radialGradient id={g} cx="43%" cy="37%" r="65%">
        <stop stopColor={crown ? '#dc954f' : light}/><stop offset=".73" stopColor={light}/><stop offset="1" stopColor={dark}/>
      </radialGradient><clipPath id={c}><path d={path}/></clipPath></defs>
      <path d={path} transform="translate(0 3)" fill={dark}/>
      <path d={path} fill={`url(#${g})`} stroke={dark} strokeWidth="1.25"/>
      <g clipPath={`url(#${c})`}>
        <path d={path} transform="translate(5 5) scale(.9)" fill="none" stroke={bread ? '#a46638' : '#503524'} opacity=".34" strokeWidth="2"/>
        {crumbs.map(([x,y,r],i)=><ellipse key={i} cx={x} cy={y} rx={r * (bread ? 1 : 1.24)} ry={r*.7}
          fill={i%3===0 ? light : i%3===1 ? dark : '#5e361f'} opacity={art === 'muffin' && i%4===0 ? '.72' : '.33'}/>)}
        {crown && crumbs.slice(20,42).map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="2.3" ry=".8" fill="#fff1bc" transform={`rotate(${i*31} ${x} ${y})`}/>)}
        {art === '280bun' && <path d="M17 27Q37 24 48 28T84 28M18 67Q46 73 83 65" fill="none" stroke="#fff1d0" strokeWidth="3" opacity=".8"/>}
        {macOpen && half === 'bottom' && <>
          <path d={path} transform="translate(6 6) scale(.88)" fill="none" stroke="#e9b879" strokeWidth="6" opacity=".77"/>
          <path d="M26 48Q50 29 75 48" fill="none" stroke="#c58b58" strokeWidth="1.7" opacity=".35"/>
        </>}
        {macOpen && half === 'middle' && <>
          <path d={path} transform="translate(5 6) scale(.88)" fill="none" stroke="#b9814c" strokeWidth="5" opacity=".78"/>
          <path d={path} transform="translate(12 13) scale(.74)" fill="none" stroke="#e8b476" strokeWidth="3" opacity=".75"/>
        </>}
        {macOpen && half === 'top' && <>
          <path d={path} transform="translate(5 5) scale(.90)" fill="none" stroke="#a65d30" strokeWidth="6" opacity=".9"/>
          <path d={path} transform="translate(12 13) scale(.76)" fill="none" stroke="#f2d5a5" strokeWidth="3" opacity=".7"/>
        </>}
        {!macOpen && half==='middle' && <path d={path} transform="translate(9 9) scale(.82)" stroke="#ae744c" fill="none" strokeDasharray="1 3" opacity=".5"/>}
      </g>
    </>;
  } else if (cheese) {
    const path = art === 'cheddar' && halfSlice ? 'M15 37L79 25L88 50L23 65Z' : 'M11 31L70 16L90 67L30 83Z';
    drawing = <><defs><linearGradient id={g} x2=".95" y2="1"><stop stopColor={cheese[0]}/><stop offset="1" stopColor={cheese[1]}/></linearGradient></defs>
      <path d={path} transform="translate(0 3)" fill={cheese[1]}/><path d={path} fill={`url(#${g})`} stroke={cheese[1]}/>
      {art==='emmental' && <path d="M42 38a4 3 0 1 0 8 0a4 3 0 1 0-8 0M59 57a3 2 0 1 0 6 0a3 2 0 1 0-6 0" fill="#dbc477"/>}
    </>;
  } else if (sauce) {
    const dots = art === 'ketchup' || art === 'mustard';
    drawing = <><defs><linearGradient id={g} x2="0" y2="1"><stop stopColor={sauce[0]}/><stop offset="1" stopColor={sauce[1]}/></linearGradient></defs>
      {dots ? [[36,35],[63,36],[50,49],[33,63],[67,61]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx={i===2?10:7} ry="6" fill={`url(#${g})`}/><ellipse cx={x-2} cy={y-2} rx="2.5" ry="1" fill="#fff0de" opacity=".41"/></g>)
        : <path d="M24 49Q39 26 67 34Q87 44 66 57Q52 66 38 59Q29 53 45 45Q61 38 64 46Q66 53 53 53" fill="none" stroke={`url(#${g})`} strokeWidth="11" strokeLinecap="round"/>}
    </>;
  } else if (art === 'tomato' || art === 'pickles' || art === 'jalapeno') {
    const red = art === 'tomato';
    drawing = <><ellipse cx="50" cy="50" rx="38" ry="34" fill={red?'#9b3d2c':'#586734'}/>
      <ellipse cx="50" cy="48" rx="35" ry="31" fill={red?'#dc6c52':'#aabc60'}/>
      <ellipse cx="50" cy="48" rx="26" ry="24" fill={red?'#ee9677':'#bdcb77'}/>
      {[0,60,120,180,240,300].map(a=><g key={a} transform={`rotate(${a} 50 48)`}><path d="M52 44Q66 26 69 38Q70 46 53 47Z" fill={red?'#b84d38':'#899950'}/><ellipse cx="62" cy="39" rx="2.1" ry="1.1" fill="#f3d9a1"/></g>)}</>;
  } else if (art === 'lettuce' || art === 'onion' || art === 'friedOnion' || art==='mixCrudites' || art==='redOnionPickles') {
    drawing = <>{leaves.map(([x,y,r],i)=>{
      const px=16+x*.68, py=21+y*.55;
      const palette = art==='lettuce'||art==='mixCrudites' ? ['#6b8536','#a2b354','#bec677','#d2daa1','#dba85a'] : art==='friedOnion' ? ['#a7602b','#bf7a36','#e2a858'] : art==='redOnionPickles' ? ['#9a3663','#c66a8b','#e2b0c5'] : ['#d7cdb5','#ede4d2','#fff6e5'];
      return <path key={i} d={art==='onion'||art==='redOnionPickles' ? 'M-10 4Q0 -7 11 2L8 4Q0 0 -8 6Z' : 'M-10 0L-5 -3L-2 -2L2 -6L8 -3L12 -5L8 1L4 2L0 6L-7 3Z'}
        transform={`translate(${px} ${py}) rotate(${i*71}) scale(${.55+r/2})`} fill={palette[i%palette.length]} stroke={palette[0]} strokeWidth=".35"/>;
    })}</>;
  } else if (art === 'bacon') {
    drawing = <g transform="rotate(-22 50 50)"><path d="M12 41Q26 34 38 41T64 41T89 40L91 58Q76 62 63 56T38 56T10 57Z" fill="#a74e3d" stroke="#7f392f"/>
      <path d="M13 46Q25 40 39 47T65 46T88 44M12 53Q25 46 37 52T62 51T89 51" fill="none" stroke="#e7a183" strokeWidth="3"/></g>;
  } else if (art === 'egg') {
    drawing = <><path d="M14 30Q26 16 51 18Q78 12 86 32Q97 55 78 73Q61 84 41 80Q16 84 9 65Q3 52 14 30Z" fill="#f6ecd4" stroke="#d4c397" strokeWidth="2"/>
      <ellipse cx="54" cy="47" rx="22" ry="19" fill="#efb231"/><ellipse cx="48" cy="41" rx="10" ry="6" fill="#ffd46a"/></>;
  } else if (art === 'bowl') {
    drawing = <><ellipse cx="50" cy="54" rx="43" ry="34" fill="#cabdaf"/><ellipse cx="50" cy="48" rx="43" ry="32" fill="#f4eee3" stroke="#aa9b8a"/><ellipse cx="50" cy="48" rx="35" ry="24" fill="#e1d6c6"/></>;
  } else {
    drawing = <g stroke={stroke} strokeOpacity=".32" strokeLinejoin="round">
      <path d={art==='box'?'M9 25L84 20L92 67L83 79L15 79L8 68Z':'M7 29L80 16L95 68L23 83Z'} fill={art==='box'?'#d7b18b':'#f3e5d1'}/>
      <path d={art==='box'?'M9 25L18 64L92 67M18 64L15 79':'M7 29L46 60L95 68M46 60L80 16M46 60L23 83'} fill="none"/>
      <path d="M39 37L62 34L65 47L42 50Z" fill="#9d4435" stroke="none" opacity=".8"/>
    </g>;
  }
  return <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">{drawing}</svg>;
}
