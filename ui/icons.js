// One character per pixel, rows separated by spaces. Transparent padding is automatic.
const colors={k:'13172e',d:'354265',b:'557eac',a:'94cbe2',w:'fff3d7',s:'e1f7ff',y:'ffd073',o:'e58c47',r:'c55648',p:'ff8170',t:'503141',m:'99584b',g:'4da392',l:'98deb1',h:'bdc0aa'};
const art={
 potato:'.....kkkkk ...kkyyyook ..kywwyyooomk .kywyyoyyyomk kyyyyyyyyoomk kyoyyyyoyoomk kyyyyyyooomk kooyyoooomk .kmoooommk ..kkmmkkk ....kk',
 sweetPotato:'.........kk .......kkprk .....kkppprk ....kpwppprk ...kpppprrmk ..kpyyyprrmk .kpywwyormk .koyyyoomk krrkooomk kmrrkkk .kkk',
 noodles:'..kkkkkkkkkk .kpppppppprrk .krrrrrrrrrmk ..kyyywyyyok ..kywoywoyok ..koywoywyok ..kwwwwwwwok ..krppppprmk ..krwwwwwrmk ..krrppprrmk .kpppppppprrk .kkkkkkkkkkkk',
 luncheonMeat:'...kkkkkkkk ..kssssssaak .kaabaaaabbk .kbbbbbbbbbk .krrrrrrrrmk .krwwwwwwrmk .krwppppwrmk .krwprrpwrmk .krwwwwwwrmk .krrrrrrrrmk .kaaaaaaaabk ..kkkkkkkkk',

 dog:'..kk......kk .kmok....komk .kmyokkkkoymk kmmoyyyyyyommk kmoywwwyyyoymk .kyykwwyykyyk .kyykwwyykyyk .koywwkkwwyok ..kowwttwwok ...krrrrrrk.kk ...koywyookkyk ..koyywwyyook ..koywwwwyyok ..kwwkyykwwwk ..kkkkkkkkkkk',
 pupNap:'...kk...kk .kkomkkkomk .kmoyyyyomkkk .koywyyyyoyyykk .kywwyyyoyyyook .kkwwykkyywwyok .kwwkkwwwyywwmk kwwwwwwwwwwmmk .kkkkkkkkkkkk',
 dogFood:'..kkkkkkkkkk ..kpppppprrk ..kwwwwwyymk .koyyyyyyyymk .kyykyykyyymk .kykykkykyymk .kyyykkyyyymk .kyykkkkyyymk .koyyyyyyyymk .krrrrrrrrrmk .kkkkkkkkkkkk',
 cloth:'......kkkkkk ....kkllggggk ..kkllllggggk .kllggggggggk klssllggggggk klsgglgdggglk klglglgdggglk kllgglgdlllgk .klllggggggk ..kkkkkkkkk',
 cotton:'.....kkkk ...kksssskk ..ksswwwssak .ksswwwwwsak ksswwwswwssak kswwwsswsssak kassssssssak .kaaassaaak ..kkkaaakk .....kggk ...klggk ....kkk',
 wood:'.....kkkk ....kyyoomkk ..kkkyoyommmk .kyykkymmttk kyoyomkkkttkk kyoymkyyoommk kymmkyoyyomtk .kkkkyooomtk .....kymmtk ......kkkk',

 house:'......kk .....kssk ...kksssskk ..kssbbbbssk .kssbddddbssk kssbddyyddbssk .kbmmmyymmmmk ..kowwwmwwwmk ..koyyymyyymk ..kommmkkkmmk ..komwmkymmmk ..kmmwmkymmmk .ksssssssssssk',
 map:'.........kk .kk.....kyyk kwwkk..kywwyk kwywwkkywwykk kwyyohhwwykk kwgwohawyowk kwlgohayygwk kwyyohoglgwk kwboohoyybwk kwabohwybawk kwwyohwywwwk .kkwwhwwkkk ....kkk',
 bag:'....kkkkkk ...koooommk ..kmyyyyoomk .kommmmmmmmk .koyyyyyyomk .komommomomk .kmmymmymmmk kdkmooommmkdk kokkkkkkkkkok kokyyyyyookok kmkooyyoomkmk .kkoommmrmkk ..kkkkkkkkk',
 person:'....kkkkkk ...kppppprk ..kprooorrrk .kryyyyyyyork .kmmmmmmmmmtk ..ktwwwwwwtk ..kwkwyykwyk ..kyyyyyyyok ...krrrrrrk ..kpgpppprgk .klgggrrggggk .kgdggrdgggdk .kkkkkkkkkkkk',
 settings:'.....kkkk .....kssk ..kkkkaaakkk .ksaaaaaaaabk .kbaakkkkaabk .kaakdwwdkaak kkabkwwyykbbkk ksabkwyyokbbbk kkbbkoyookbbkk .kaabkkkkbbbk .ksaaabbbbabk ..kkkbabbkkk .....kbbk .....kkkk',
 search:'...kkkkkk ..kssssaak .ksaaaabbak ksaawwaabbk ksawaaaaabk ksawaaaabbk ksaaaaabbbk .kabbbbbakdk ..kaaaaakkok ...kkkkk.komk ..........komk ...........kmk ............k',
 tools:'........kk ......kkssk.kk .....kssbakksk .....ksaabbbbk ......kbbbbbk ......kyokk .....kyomk ....kyomk ...kyomk ..kyomk .kyomk kyomk kmrk .kk',
 medical:'....kkkkkk ...kssaaabk ...kbkkkkbk .kkkkkkkkkkkk ksswwwwwwwwaak kswyyrryyyywak kswwwrrwwwwwak kswwrrrrrrwwak kswwrrrrrrwwak kswwwrrwwwwwak kswwwrrwwwwwak kaaaaaaaaaabbk .kkkkkkkkkkkk',
 bed:'kk kok kok.kkkk kokksswakkkkk kokwwwakllllgk komaaabkgggggk kyyyyyyooooomk kmmmmmmmmmmmtk kokkkkkkkkkkmk kok........kmk .k..........k',
 shield:'.....kk ...kkyykk .kkyywwyykk kyyaassbbbyk kyassssbbbok koaassbbdbok koaasbbddbok .kabbddddbk .kobbdddbok ..kobddbok ...kommok ....kook .....kk',
 food:'...w...w ..w...w..w ...w...w..w ....kkkkk ..kkwwwwwkk .kwyswwyswwk ksssssssssssk .kprrrrrrrrk .kryyyyyyyrk ..krrrrrrrk ...kmmrrmk ....kyyyk ....kkkkk',
 water:'.....k ....kak ....ksak ...kssak ..ksaaabk .ksaaaabbk kssaaaaabbk ksawsaaabbk ksawaaabbbk kbaaaabbbbk .kbbbbbbdk ..kdddddk ...kkkkk',
 fuel:'......k .....kyk .....kyok ..k.kyoork .kokkyyork .kooyyyorrk kroyywyyork kroyywwyork kroywwwwork krrowwwwork .krrywwork ..krrrrrk ...kkkkk',
 material:'..kkkkkkkkk ..kppprppprk ..krrrmrrrmk ..kmmmtmmmtk kkkkkkkkkkkkk kppprppprppprk krrrmrrrmrrrmk kmmmtmmmtmmmtk kkkkkkkkkkkkkk',
 store:'..kkkkkkkkk .kyyyyyyyyok .kssssssssak kppwwrrwwpprk krrwwrrwwrrmk .kbbbbbbbbbk .kossskooymk .koaaakwwymk .koaaakwyymk .kommmkmmymk ksssssssssssk',
 snow:'.....a ..a..s..a ...a.s.a .a..asa..a ..aaaaaaa sssssssssss ..aaaaaaa .a..asa..a ...a.s.a ..a..s..a .....a',
 chevron:'aa .aa ..aa ...aa ..aa .aa aa',
 health:'.kkk..kkk kpppkkpppk kpwprrpppk kppprrpppk kprrrrrrrk .krrrrrrk ..krrrrk ...krrk ....kk',
 temperature:'..kk .ksak .ksak.aa .kwak .kyak.aa .koak .krak.aa kprrrk kprrrk .krrk ..kk',
 energy:'.....kk ....kyk ...kyyk ..kyyok .kyyyok kyyyyyyyk kkkkoyyk ...koyk ..koyk ..kok ..kk',
 save:'kkkkkkkkkkk kbswwwwbbbk kbswwwwbkak kbswwwwbkak kbbaaaabbbk kbbbbbbbbbk kbkkkkkkkbk kbkwwwwwkbk kbkyaaaakbk kbkywwwwkbk kkkkkkkkkkk',
 lock:'...kkkk ...kaak ..kskkak ..ka..bk ..ka..bk .kkkkkkkk koyyyyyyomk koyykkkyomk koyykkkyomk komyykyyomk kmmmmmmmmmk .kkkkkkkkk',
 radio:'..k ...k ....k .....k .kkkkkkkkkkk kyyyooooooomk kommmmmmmmmmk komdkdkmyyymk komdkdkmkkkmk komdkdkmooymk kmmmmmmmmmmmk .kkkkkkkkkkk',
 coat:'...kkkkkk ..kaassbbk .kggasaggdk kglggsggggdk kggggsgdggdk klkggsgggkgk kgkggsgggkgk kgkgdsddgkgk kdkggsgggkdk .kkddbdddk .kkkkkkkkk',
 sofa:'..kkkkkkkkk .kplllglllgk .kllggkggggk kkggggkggggkk klkkkkkkkkklk kggllllllgggk kgggggggggggk .kdddddddddk .kk.......kk',
 bath:'..kk .kaak .k.kk .k .k ksssssssssssk kaaaaaaaaaabk .kaaaaaabbak ..kbbbbbbbk ...kkkkkkk ...k.....k',
 walker:'...kkkkkk ..khhlglgk .khhgggggdk .kgkkggkkdk .kgppggppdk ..kggkkggk ..kmgwwgmk .kbbmmmmdbk khgdbbddbbgk kgkdbbddbdgk .kkddddddkk ...kdkkdk ..kddkkddk',
 stalker:'...kkkkkk ..kbbbbbakk .kbaabbbaabk kbadgggggdbk kbdkkggkkdbk kbdyyggyydbk .kbdgwwgdbk ..kbbddbbk .kaabbbbbbk kbbdkbbkdbbk kgdkdbbkdkgk .kkddddddkk ...kdkkdk ..kddkkddk'
};
Object.assign(art,{hunger:art.food,thirst:art.water,bedroom:art.bed,spare:art.bag,living:art.sofa,kitchen:art.food});
const cache=new Map();
export function icon(name){
  if(!Object.hasOwn(art,name))name='house';
  if(cache.has(name))return cache.get(name);
  const rows=art[name].split(' ');
  const left=Math.floor((16-Math.max(...rows.map(row=>row.length)))/2);
  const top=Math.floor((16-rows.length)/2);
  const paths={};
  rows.forEach((row,y)=>[...row].forEach((key,x)=>{
    if(colors[key])paths[key]=(paths[key]||'')+`M${x+left} ${y+top}h1v1h-1z`;
  }));
  const svg=`<svg class="fs-sprite" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${Object.entries(paths).map(([key,d])=>`<path fill="#${colors[key]}" d="${d}"/>`).join('')}</svg>`;
  cache.set(name,svg);
  return svg;
}
