---
layout: default
title: Política de Segurança (PT-BR)
---

# 🔒 Política de Segurança

## Versões suportadas

O desenvolvimento ativo acontece no branch `main`. Apenas o commit mais recente no `main` recebe atualizações de segurança.

## Reportando uma vulnerabilidade

Por favor, reporte problemas de segurança **de forma privada** via
[GitHub Security Advisories](https://github.com/bernardopg/steam-idler-python/security/advisories/new),
ou por email para `security@steam-idle-bot.local` com:

- uma descrição clara do problema,
- passos para reproduzir, e
- qualquer código de prova de conceito ou logs que demonstrem o impacto (redija os segredos).

Por favor, **não** abra uma issue pública para vulnerabilidades. Nosso objetivo é reconhecer os relatórios em até 5 dias úteis e coordenar com você um cronograma de correção e divulgação.

## Manejo de credenciais & cookies da Steam

Este bot usa credenciais reais da Steam e **cookies de sessão**, que são tão sensíveis quanto senhas. Trate-os adequadamente:

- `.env`, `config.py` e `.cache/` são ignorados pelo git — mantenha-os locais e nunca faça commit.
- **Nunca cole cookies, tokens ou sua chave de API** em issues, logs ou capturas de tela. Ao compartilhar logs para depuração, redija-os.
- O bot só conversa com endpoints oficiais da Steam via HTTPS; nenhum dado é enviado para outro lugar.
- `AUTO_BROWSER_COOKIES` lê cookies apenas do seu navegador local, na sua máquina. Nada é enviado para fora.
- Prefira uma conta Steam dedicada/secundária e rotacione sua chave Web API se suspeitar de exposição.
- O `.env` é gravado com permissão só do dono (`0600`). Se você o criou à mão, rode `chmod 600 .env`.
- O backend `native` guarda um **refresh token** da Steam em `NATIVE_SESSION_PATH` (`.cache/steam_native_session.json`, permissão `0600`, ignorado pelo git). Ele entra na conta sem senha nem Steam Guard por meses, então proteja-o como a senha. Para revogar, apague o arquivo e remova o dispositivo "Steam Idle Bot" em Steam → Detalhes da conta → Dispositivos autorizados; trocar a senha também o revoga.

## Exposição da interface web

A interface web (`--web`) **não tem login**. Ela foi feita para ser aberta só na máquina que roda o bot:

- Escuta em `127.0.0.1` e só responde a requisições cujo `Host` seja um nome de loopback, o que bloqueia ataques de DNS rebinding vindos de sites que você visita.
- Ações (iniciar/parar, configurações, códigos do Steam Guard) e o WebSocket ao vivo recusam requisições de outras origens (CSRF / sequestro de WebSocket entre sites).
- Segredos (senha, chave Web API, cookies de sessão) nunca voltam para o navegador; aparecem mascarados.

Não exponha a porta na rede ou na internet (redirecionamento de porta, bind em `0.0.0.0`, túneis públicos). Para acessar remotamente, use um túnel SSH: `ssh -L 8765:127.0.0.1:8765 host`.

## Advisories conhecidos / aceitos

Nenhum. Versões anteriores aceitavam os advisories de DoS do protobuf
**GHSA-8qvm-5x2c-j2w7** e **GHSA-7gcm-g887-7qv7**, porque a biblioteca legada
`steam[client]` travava `protobuf<4`. Essa biblioteca e o protobuf foram removidos: o
cliente `native` embutido usa um codec mínimo próprio, que só interpreta os campos dos
seus schemas fixos (sem recursão guiada pelos dados, sem groups) e transforma qualquer
buffer malformado em pacote descartado. O CI roda o `pip-audit` sem advisories ignorados.
