ADAPTAÇÃO DO CHATBOX PARA SOCIAL STREAM NINJA

Arquivos:
- socialstream-pack.css
- socialstream-pack.js

O JavaScript observa o #output do dock.html e converte cada .highlight-chat
para a estrutura visual do stream pack. Ele não usa eventos ou Fields do
StreamElements.

CONFIGURAÇÃO PRINCIPAL
Abra socialstream-pack.js e ajuste o objeto CONFIG no início:
- maxMessages: número máximo de mensagens visíveis
- hideAfterSeconds: tempo até remover; use 0 para nunca remover
- hideCommands: oculta mensagens começando com !
- ignoredUsers: lista de usuários ignorados
- usePlatformColors: usa cores de YouTube/Twitch/Kick
- customNameColor: cor única quando usePlatformColors for false
- stripeColorOverride: força uma única cor para as listras
- showPlatformIcon: mostra ícone da plataforma junto aos badges
- showProfilePicture: mostra avatar

MODO RECOMENDADO
1. Hospede os dois arquivos em uma URL HTTPS pública, por exemplo GitHub Pages.
2. Use o dock do Social Stream Ninja como Fonte de Navegador.
3. Injete o JavaScript com o parâmetro &js= usando a URL codificada do arquivo JS.
4. Cole o conteúdo de socialstream-pack.css no campo CSS personalizado da Fonte de Navegador do OBS.

Exemplo conceitual:
https://socialstream.ninja/dock.html?session=SUA_SESSAO&js=URL_CODIFICADA_DO_JS

ALTERNATIVA
Crie um tema/template próprio do Social Stream Ninja e referencie os dois arquivos
no HTML do tema. Isso evita depender do campo Custom CSS do OBS.

OBSERVAÇÃO
O código de eventos (subs, tips, merch e superchat como cards separados) foi
removido porque esses eventos eram fornecidos pelo StreamElements. Este pacote
adapta apenas as mensagens já entregues pelo Social Stream Ninja. Mensagens pagas
que chegarem como mensagens normais continuam aparecendo, mas não são convertidas
em um card de evento separado.
