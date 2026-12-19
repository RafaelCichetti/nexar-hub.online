import { comercial } from './src/comercial.js';

const site = 'https://nexarhub.com.br/';
const empresa = {
  '@type':'Organization', '@id':site+'#empresa', name:'Nexar Hub', url:site,
  logo:site+'icon.png',
  ...(comercial.whatsapp ? { telephone:'+'+comercial.whatsapp } : {}),
  address:{'@type':'PostalAddress',streetAddress:'Avenida Paulista', addressLocality:'São Paulo',addressRegion:'SP',addressCountry:'BR'},
  founder:['Rafael Cichetti','Pablo Negri'].map(name=>({'@type':'Person', name}))
};
const ref = {'@id':empresa['@id']};
const website = {'@type':'WebSite','@id':site+'#site',url:site,name:'Nexar Hub',inLanguage:'pt-BR',publisher:ref};

export function metadata(html,file) {
  const home = file === 'index.html';
  const url = home ? site : site+file;
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  const page = {'@type':'WebPage','@id':url+'#pagina',url,name:title,description,inLanguage:'pt-BR',isPartOf:{'@id':website['@id']},publisher:ref};
  const graph = [empresa,website,page];
  const service = html.match(/data-projeto="([a-z-]+)"/)?.[1];
  if(service){
    const name = html.match(/<h1>(.*?)<\/h1>/)[1];
    page.mainEntity = {'@id':url+'#servico'};
    graph.push({'@type':'Service',...page.mainEntity,name,description,url,provider:ref});
  }
  const tags = {
    'og:type':'website','og:locale':'pt_BR','og:site_name':'Nexar Hub','og:title':title,
    'og:description':description,'og:url':url,'og:image':site+'img/ceu-poster.jpg',
    'og:image:width':'960','og:image:height':'540','og:image:alt':'Céu azul sobre o lago e as montanhas da Nexar Hub'
  };
  return [
    '<link rel="canonical" href="'+url+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries(tags).map(([key,val])=>'<meta property="'+key+'" content="'+val+'">'),
    '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'
  ].join('\n  ');
}

export function sitemap(files){
  const entries = files.map(f=>'<url><loc>'+site+(f==='index.html'?'':f)+'</loc></url>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.join('\n')+'\n</urlset>';
}
