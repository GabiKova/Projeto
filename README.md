# Champagne Catalog

A simple web application for managing a champagne catalog. The project uses an HTML, CSS and JavaScript frontend, a Node.js and Express backend, a REST API and a MySQL database.

## Technologies

- HTML
- CSS
- JavaScript
- Node.js
- Express
- MySQL
- mysql2
- dotenv

## How package.json was created

The `package.json` file identifies the Node.js project, stores its dependencies and defines the commands used to run the application.

It was first created with:

```bash
npm init -y
```

The main libraries were then installed:

```bash
npm install express mysql2 dotenv
```

`nodemon` was also installed as a development dependency so the server restarts automatically during development:

```bash
npm install -D nodemon
```

The main scripts in `package.json` are:

```json
{
  "scripts": {
    "dev": "nodemon --legacy-watch server.js",
    "start": "node server.js"
  }
}
```

Use `npm run dev` during development. Use `npm start` to run the server normally with Node.js.

## Creating the database

Open `database.sql` in MySQL Workbench and execute all its contents.

## Configuring the environment

Create a `.env` file, then add your MySQL settings:

```env
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=your_password
DATABASE_NAME=catalogo_champagnes_db
PORT=3010
```

## Installing and running

```bash
npm install
npm run dev
```

Then open this address in your browser:

```txt
http://localhost:3010
```

## API routes

```txt
GET    /api/estado
GET    /api/champagnes
GET    /api/champagnes/:id
POST   /api/champagnes
PUT    /api/champagnes/:id
PATCH  /api/champagnes/:id/favorito
DELETE /api/champagnes/:id
```

## Data example

A champagne record has the following fields:

```txt
id
nome
marca
tipo
ano
preco
imagem
favorito
```

## Extra feature

The form lets users choose an image for each champagne. The image is stored in the database's `imagem` field and displayed on the champagne card.

## Pre-delivery checklist

- Confirm that MySQL is running.
- Execute `database.sql`.
- Confirm that `.env` contains the correct password.
- Run `npm install`.
- Run `npm run dev`.
- Open `http://localhost:3010`.
- Create, edit, favorite and delete a champagne through the frontend.
