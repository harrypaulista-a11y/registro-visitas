# Registro de visitas transparente

## O que faz
- Página pública com aviso claro e escolha de aceitar/recusar.
- Só registra a visita após consentimento.
- Registra IP, data/hora e user-agent (do qual navegador/sistema podem ser identificados).
- Tenta obter país/região/cidade aproximados a partir do IP usando ipapi.co. Isso pode falhar e não identifica endereço residencial.
- Apaga registros com mais de 30 dias quando há novos acessos ou consultas ao painel.
- Painel administrativo em `/admin.html`, protegido por senha.

## Executar localmente
Requer Node.js 18 ou superior.

```bash
npm install
# Linux/macOS:
ADMIN_PASSWORD='uma-senha-forte' npm start
# PowerShell:
$env:ADMIN_PASSWORD='uma-senha-forte'; npm start
```
Abra `http://localhost:3000` e `http://localhost:3000/admin.html`.

## Publicar
Use um serviço de hospedagem Node.js (por exemplo, Render ou Railway):
1. Envie estes arquivos para um repositório privado no GitHub.
2. Crie um novo serviço Web Node no provedor e conecte o repositório.
3. Configure o comando de início como `npm start`.
4. Crie a variável de ambiente `ADMIN_PASSWORD` com uma senha forte e exclusiva.
5. Configure armazenamento persistente para o arquivo `visits.json`, se o provedor oferecer essa opção. Sem disco persistente, os registros podem ser perdidos em reinicializações ou novas implantações.
6. Depois da implantação, use o endereço HTTPS fornecido pelo provedor. O painel fica em `/admin.html`.

## Importante
- Não use o painel sem HTTPS e não compartilhe a senha.
- IP e dados associados podem ser dados pessoais. Informe a finalidade, base legal, retenção e contato do responsável, e revise o aviso para cumprir a LGPD antes de publicar.
- A localização por IP é aproximada e pode estar errada (VPN, rede móvel, provedor).
- O app confia no cabeçalho de proxy para obter o IP real; publique somente atrás de um provedor de hospedagem/proxy confiável.
- Para uso real, considere banco de dados, controle de acesso mais robusto, política de privacidade e revisão de segurança.
