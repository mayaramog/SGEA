# Trabalho prático - Sistema de Gerenciamento de Eventos

Trabalho referente a materia de "Laboratório de programação para WEB".

````
Integrantes:
  Gustavo Cortez de Paula
  Mayara Marques de Oliveira Gonçalves
  Ray Santiago Del Negro

Professor:
  Humberto Lidio Antonelli
````
## Como Executar
1. Clone este repositório:
   ```bash
   git clone https://github.com/mayaramog/SGEA.git
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Configure a conexão com o banco de dados no arquivo `.env` com suas credenciais do PostgreSQL.
   
Exemplo de .env:

![Image](https://github.com/user-attachments/assets/92809a59-4eaa-49f1-8afa-4dd650ed89b8)
  ```bash
  JWT_SECRET=eyJhbGciOiJIUzI1NiJ9.eyJSb2xlIjoiQWRtaW4iLCJJc3N1ZXIiOiJJc3N1ZXIiLCJVc2VybmFtZSI6IkphdmFJblVzZSIsImV4cCI6MTc1MTE1NDMwOCwiaWF0IjoxNzUxMTU0MzA4fQ.ubDU6VgGlu4Wlivi0gjbuI203MPTCgKVR2Pap_mN-m0
  # Banco de dados PostgreSQL
  DB_HOST=localhost
  DB_PORT=5432
  DB_USERNAME=postgres
  DB_PASSWORD=1234
  DB_DATABASE=sgea
  
  # Porta da aplicação
  PORT=3000
   ```

4. Inicie a aplicação em modo de desenvolvimento:
   ```bash
   npm run start:dev
   ```
5. Acesse a API em `http://localhost:3000` e utilize o Swagger disponível em `/docs` para explorar os endpoints.


##  Exemplos básicos de requisições HTTP para inscrição em eventos e seleção de sessões.
1. Crie um Evento (POST com os dados do evento):
   ```bash
   http://localhost:3000/events   
   ```
2. Crie uma Palestra relacionada ao evento criado (POST com os dados da sessao com inscricaoAutomatica):
   ```bash
   http://localhost:3000/sessions/lecture  
   ```
3. Crie um Minicurso relacionada ao evento criado (POST com os dados da sessao sem inscricaoAutomatica):
   ```bash
   http://localhost:3000/sessions/workshop 
   ```
4. Faça a incrição de um usuário ao evento criado (POST, o usuário vai ser inscrito também na palestra com inscricao automatica):
   ```bash
   http://localhost:3000/enrollments
   ```
5. Faça a incrição do mesmo usuário ao Minicurso do evento criado (POST com o envio do id do Minicurso):
   ```bash
   http://localhost:3000/enrollments/{id da inscrição do evento}/workshops
   ```

## Exemplos básicos de requisições HTTP para login, emissão/validação de certificados e relatórios.
1. Crie um usuário (POST)
```bash
http://localhost:3000/users
```
2. Faça a autenticação do usuário, obtenha o token JWT e realize o login assim as permissões para cada usuário e tipo serão obtidas (POST para obter a JWT)
```bash
http://localhost:3000/auth/login
```
3. Caso queira recuperar os dados do usuário autenticado (GET)
```bash
http://localhost:3000/auth/me
```
4. Para gerar os certificados e relatório de um evento, ele precisa ser finalizado (POST para alterar o status do evento)
```bash
http://localhost:3000/events/{id do evento a ser finalizado}/finalize
```
5. Para listar os certificados de um participante (GET)
```bash
http://localhost:3000/certificates/participant/{id do usuario}
```
6. Para listar os certificados em que um usuário foi um palestrante (GET)
```bash
http://localhost:3000/certificates/speaker/{id do usuario}
```
7. Para realizar a validação do certificado através do seu código único (GET)
```bash
http://localhost:3000/certificates/validate/{codigo presente no certificado gerado}
```
8. Para revogar um certificado através do seu id (PATCH pois altera sua data de update)
```bash
http://localhost:3000/certificates/validate/{id do certificado}/revoke
```
9. Para obter o certificado, através do seu id, em PDF e baixa-lo (GET)
```bash
http://localhost:3000/certificates/{id do certificado}/pdf
```
10. Caso o organizador do evento queira gerar um relatório detalhado de um evento que foi finalizado (o organizador só visualiza os relatórios dos eventos criados pelo mesmo) (GET)
```bash
http://localhost:3000/events/{id do evento}/report
```
11. E caso o organizador queira obter esse relatório em um documento PDF (GET)
```bash
http://localhost:3000/events/{id do evento}/report/pdf
```

## Descrição 

O objetivo do trabalho é desenvolver o Sistema de Gerenciamento de Eventos Acadêmicos
(SGEA), uma aplicação backend que permita organizar e gerenciar eventos acadêmicos de forma
eficiente. O sistema deve possibilitar que organizadores criem eventos com palestras e minicursos,
gerenciem sessões e inscrições, controlem capacidades máximas e emitam certificados digitais para
participantes e palestrantes.

Por meio deste trabalho, os estudantes terão a oportunidade de aplicar conceitos
fundamentais de desenvolvimento web, como modelagem de banco de dados relacional,
implementação de APIs RESTful com NestJS e boas práticas de organização de código, enquanto
constroem uma solução prática para um cenário realista.

## Descrição geral
Imagine um grande evento acadêmico, como uma Semana de Sistemas de Informação, onde
estudantes, professores e profissionais se reúnem para compartilhar conhecimento e experiências.
Este evento inclui palestras sobre temas relevantes e minicursos práticos que aprofundam o
aprendizado em áreas específicas. Para organizar tudo isso, é necessário um sistema robusto que
permita gerenciar os eventos, suas sessões e os participantes de forma eficiente.

Sua equipe foi contratada para desenvolver o Sistema de Gerenciamento de Eventos
Acadêmicos (SGEA), que será utilizado por organizadores para criar eventos, cadastrar palestras e
minicursos, gerenciar inscrições e emitir certificados ao final. O sistema também permitirá que os
participantes se inscrevam nos eventos e automaticamente em todas as palestras, além de
selecionar os minicursos desejados, respeitando a capacidade máxima de cada sessão.

O SGEA deve ser simples de usar, mas poderoso o suficiente para lidar com eventos
complexos. Ele será desenvolvido em NestJS, utilizando um banco de dados relacional (PostgreSQL)
para armazenar informações sobre usuários, eventos e sessões.

## Funcionalidades
- Gerenciamento de usuários com papéis: Organizador, Palestrante e Participante
- Criação e edição de eventos acadêmicos
- Cadastro de sessões, incluindo palestras e minicursos
- Inscrições automáticas em palestras ao se inscrever em um evento
- Seleção de minicursos pelo participante, respeitando capacidade máxima de cada sessão
- Emissão de certificados digitais para participantes e palestrantes ao final do evento

## Tecnologias Utilizadas
- NestJS para estrutura de aplicação backend
- TypeScript como linguagem principal
- PostgreSQL como banco de dados relacional
- TypeORM para mapeamento objeto-relacional
- Jest para testes unitários e de integração


## Requisitos Funcionais
Detalhamento dos principais requisitos conforme especificação:
1. O sistema deve permitir o cadastro de eventos com título, descrição e datas.
2. Cada evento pode ter várias sessões do tipo palestra ou minicurso.
3. Participantes devem se inscrever no evento e automaticamente em todas as palestras.
4. Participantes podem escolher minicursos até o limite de vagas disponíveis.
5. Organizadores podem gerar certificados digitais em PDF para usuários que concluíram as atividades do evento.

