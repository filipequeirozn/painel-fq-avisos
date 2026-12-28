# Avisos do Painel FQ

Página instalável que recebe avisos no celular. Não guarda nem mostra casos, clientes ou processos.

- `app.js` tem só a chave **pública** dos avisos. A chave privada e o endereço de cada aparelho ficam no computador do escritório.
- O texto do aviso chega cifrado de ponta a ponta (RFC 8291) e só o aparelho consegue abrir.
