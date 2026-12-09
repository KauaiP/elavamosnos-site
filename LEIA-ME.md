# Site E Lá Vamos Nós Viagens

Site estático e responsivo (HTML + Bootstrap 5) com painel de edição (Decap CMS) em `/admin`.

## Estrutura
| Pasta / arquivo | O que é |
|---|---|
| `index.html`, `destinos.html`, `novidades.html`, `sobre.html`, `nosso-servico.html`, `contato.html`, `pacote.html` | Páginas (não precisam ser editadas) |
| `data/*.json` | **Todo o conteúdo**: pacotes, preços, banners, textos, contatos. É isso que o painel edita. |
| `images/uploads/` | Fotos (as atuais são provisórias, banco de imagens livre Unsplash/Picsum) |
| `images/brand/` | Logo colorido, logo branco (rodapé), favicon |
| `assets/css/style.css` | Visual. As cores da marca ficam no topo (`--azul`, `--azul-2`, `--amarelo`). |
| `admin/` | Painel de edição |

## Como o cliente edita (depois de publicado)
1. Acessar `https://www.elavamosnosviagens.com.br/admin/` e entrar com e-mail e senha.
2. **Pacotes de viagem → Lista de pacotes**: abrir um pacote, mudar preço, fotos e textos.
   - "Mostrar em Roteiros em destaque" coloca o pacote na home.
   - "Mostrar em Novidades" coloca o pacote na página Novidades (viagens inéditas) com o selo "Novidade". O "preço antigo" (opcional) aparece riscado no card.
3. **Páginas**: banners da home, Sobre nós, Nosso Serviço (seguro viagem), etc.
4. **Configurações**: WhatsApp, e-mail, endereço e redes sociais.
5. Clicar em **Publicar**. O site atualiza sozinho em cerca de 1 minuto.

## Publicação (recomendado: Netlify, gratuito)
1. Criar um repositório no GitHub com esta pasta.
2. Em netlify.com: *Add new site → Import from GitHub* (sem comando de build; pasta de publicação: raiz).
3. No site da Netlify: *Site configuration → Identity → Enable*. Em *Registration*, escolher **Invite only**. Em *Services → Git Gateway*, clicar em **Enable**.
4. *Identity → Invite users*: convidar o e-mail do cliente (e o seu).
5. *Domain management*: adicionar `www.elavamosnosviagens.com.br` e apontar o DNS no Registro.br conforme as instruções da Netlify.

> Observação: a Netlify anunciou a descontinuação do *Identity*. Se ele não estiver mais disponível
> no momento da publicação, troque o login por GitHub (`backend: name: github`, `repo: usuario/repositorio`
> em `admin/config.yml`). O cliente então entra com uma conta do GitHub.

## Testar no computador
O site precisa ser aberto por um servidor (não funciona com duplo clique no arquivo):
```bash
python3 -m http.server 8080
```
Abra http://localhost:8080. Para testar o painel sem internet/login, em outro terminal na mesma pasta:
```bash
npx decap-server
```
e abra http://localhost:8080/admin/ (as alterações são gravadas direto nos arquivos de `data/`).
