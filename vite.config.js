import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { metadata, sitemap } from './seo.js';
import { comercial } from './src/comercial.js';

const files = readdirSync(import.meta.dirname).filter(f=>f.endsWith('.html'));
const MARCA = /<!--\s*@secao\s+([\w-]+)\s*-->/g;
const inclui = html => html.replace(MARCA, (_, nome) =>
  inclui(readFileSync(resolve(import.meta.dirname,'src/sections/'+nome+'.html'),'utf8')));

function render(html,ctx){
  const file = basename(ctx.filename);
  let page = inclui(html);
  page = page.replace('<!-- @seo -->',metadata(page,file));
  if(comercial.whatsapp) {
    const number = comercial.whatsapp.replace(/^55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    page = page.replace('id="contato" class="hwf-link"></a>', 'id="contato" class="hwf-link" href="https://wa.me/'+comercial.whatsapp+'">WhatsApp '+number+'</a>');
  }
  if(file !== 'index.html'){
    const type = page.match(/data-projeto="([a-z-]+)"/)?.[1];
    if(type) page = page.replaceAll('href="#orcamento"', 'href="./?projeto='+type+'#orcamento"');
    page = page.replaceAll('href="#','href="./#').replaceAll('href="./'+file+'"','href="./'+file+'" aria-current="page"');
  }
  return page;
}
const xml = sitemap(files);
export default defineConfig({
  plugins:[{
    name:'css-inicial',
    // A primeira tela usa a mesma folha do Vite, sem esperar outra requisição.
    transformIndexHtml: {order:'post',handler(html,ctx){
      if (!ctx.bundle || basename(ctx.filename)!=='index.html') return html;
      return html.replace(/<link rel="stylesheet"[^>]+href="\.\/assets\/([^"]+\.css)"[^>]*>/g,(tag,name)=>{
        const css = ctx.bundle['assets/'+name]?.source;
        if (typeof css!=='string') return tag;
        return '<style>'+css.replace(/url\(\.\//g,'url(./assets/').replaceAll('url(../','url(./')+'</style>';
      });
    }}
  },{
    name:'secoes',
    transformIndexHtml:{order:'pre',handler:render},
    generateBundle(){this.emitFile({type:'asset',fileName:'sitemap-nexar.xml',source:xml})},
    configureServer(server){
      server.middlewares.use('/sitemap-nexar.xml',(_,res)=>{res.setHeader('Content-Type','application/xml');res.end(xml)});
    },
    handleHotUpdate({file,server}){
      if(file.includes('/src/sections/') && file.endsWith('.html'))server.ws.send({type:'full-reload'});
    }
  }],
  base:'./',
  build:{rolldownOptions:{input:files.map(f=>resolve(import.meta.dirname,f))},target:'es2022',assetsInlineLimit:0}
});
