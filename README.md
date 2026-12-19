# Nexar Hub

Site institucional em português do Brasil com Vite, HTML, CSS, JavaScript, GSAP, Lenis e WebGL2. O vídeo, as pinturas e a base gráfica vêm do pacote fornecido. O logotipo e o ícone vêm do site oficial da Nexar. A assinatura central combina o símbolo oficial com o nome em Schibsted Grotesk. Ajuste a composição em src/sections/marca.html e src/sections/hero.css.

## Execução local

Use Node.js 22.23.4 ou uma versão compatível com Vite 8. Abra o terminal nesta pasta.

```sh
npm ci
npm run dev
```

Para compilar e conferir o resultado, use os comandos abaixo.

```sh
npm run build
npm run preview
```

No PowerShell com restrição de scripts, use npm.cmd. Abra o endereço exibido no terminal. A versão 8.4.4 do Vite substitui 8.3.5 devido ao alerta GHSA-p4f5-76q4-ffq7 do npm audit. O arquivo de bloqueio fixa as dependências.

## Publicação

Para produção, execute npm run build -- --mode publicacao. Preserve a instalação WordPress, todas as rotas já publicadas e o sitemap atual. Configure a raiz para servir a nova home em ambiente de teste antes de trocar a página pública. Não apague os arquivos do servidor. O pacote ZIP de publicação contém os mesmos arquivos na raiz. A configuração usa caminhos relativos. Evite abrir o HTML direto pelo gerenciador de arquivos.

A URL canônica e os metadados de compartilhamento gerados por seo.js apontam para https://nexarhub.com.br/ e a imagem /img/ceu-poster.jpg. Se publicar em endereço diferente, ajuste esses campos e recompile. Mantenha acessível a [política de privacidade existente](https://nexarhub.com.br/politica-de-privacidade), vinculada no rodapé. A página atual de privacidade é externa a este pacote.

## Manutenção

- Edite o WhatsApp e o e-mail em src/comercial.js. O número (17) 99769-1100 foi fornecido pelo responsável pelo projeto e substitui o telefone da versão anterior. O visitante confirma o envio no aplicativo. Sem WhatsApp, o site prefere e-mail e, sem ambos, oferece cópia do resumo.
- Os campos são sincronizados em memória. Não há armazenamento persistente, envio automático nem análise dos pedidos.
- Altere textos em src/sections e cores em src/styles/tokens.css. Os parâmetros ?tema=anil, ?tema=mar e ?pronto permitem conferir temas e pular a abertura.
- Os exemplos são ilustrativos. A seção de marcas foi omitida por falta de autorização. Antes de inserir casos reais, confirme o uso dos nomes e materiais.
- Para conferir uma instalação em subpasta, copie dist para uma pasta chamada nexar dentro de um diretório de teste e execute `python -m http.server 8080 --bind 127.0.0.1` nesse diretório. Abra http://127.0.0.1:8080/nexar/.


## Efeitos visuais

Os botões usam CSS e eventos de ponteiro em src/styles/vidro.css e src/main.js. O rodapé compartilhado da página inicial e de Feedbacks usa Canvas 2D. Ajuste a palavra, as cores e as molas em src/components/ui/halftone-wordmark-footer.js. Edite os links em src/sections/rodape.html e o layout em src/sections/rodape.css. O modo de movimento reduzido mantém a retícula estática. Para abrir o rodapé diretamente, acrescente #rodape à URL de cada página.

## Feedbacks

A página /feedbacks.html usa os 50 depoimentos de src/sections/depoimentos.html na prévia e na publicação. Cada figura contém inicial, nome, cargo, empresa e texto integral. Ao editar a lista, atualize também a contagem inicial em feedbacks.html. O mural distribui os cartões entre quatro colunas e oculta as cópias animadas dos leitores de tela. O botão Ver lista exibe os originais na ordem de cadastro.

## Busca orgânica

O Vite compila os HTML da raiz e gera sitemap-nexar.xml. O arquivo seo.js inclui os dados da empresa, os dados de cada serviço e os endereços canônicos. O telefone vem de src/comercial.js. Mantenha a linha do sitemap existente no robots.txt e acrescente a seguinte linha após publicar e verificar o novo XML.

    Sitemap: https://nexarhub.com.br/sitemap-nexar.xml

A listagem de serviços aparece em src/sections/rodape.html. Os links de orçamento usam o parâmetro projeto e nunca incluem o texto digitado pelo visitante na URL do site.
