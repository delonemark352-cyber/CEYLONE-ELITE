const DATA_URL = new URL("../data/destinations.json", document.currentScript.src);
const grid=document.getElementById("destination-grid");
let destinations=[];
async function commonsImage(query){
 const url="https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent("filetype:bitmap "+query)+"&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&format=json&origin=*";
 try{const r=await fetch(url);if(!r.ok)throw Error();const j=await r.json();const pages=Object.values(j.query?.pages||{});const usable=pages.map(p=>{const i=p.imageinfo?.[0],m=i?.extmetadata||{};return {url:i?.thumburl||i?.url,title:p.title,author:m.Artist?.value||"Author not listed",license:m.LicenseShortName?.value||"",licenseUrl:m.LicenseUrl?.value||"",description:m.ImageDescription?.value||"",page:i?.descriptionurl||""}}).filter(x=>x.url&&x.license&&/CC BY|CC0|Public domain|CC BY-SA|CC BY-NC/i.test(x.license));return usable.slice(0,10)}catch(e){return []}
}
function card(d,i){return `<a class="destination-card" href="destinations/${d.slug}/index.html"><div class="card-copy"><small>${d.category}</small><h3>${d.name}</h3><p>${d.region}</p></div></a>`}
