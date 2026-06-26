require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3010);

// Increases the JSON limit to receive the champagne image.
app.use(express.json({ limit: "10mb" }));

const pool = mysql.createPool({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT || 3306),
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
});

app.use((req, res, next) => {
  const hora = new Date().toLocaleTimeString("en-GB");
  console.log(`[${hora}] ${req.method} ${req.url}`);
  next();
});

app.use(express.static(path.join(__dirname, "frontend")));

function validarChampagne(req, res, next) {
  const tiposValidos = ["brut", "extra brut", "demi-sec", "rose", "blanc de blancs", "outro"];
  const { nome, marca, tipo, ano, preco, imagem } = req.body;

  const nomeLimpo = String(nome || "").trim();
  const marcaLimpa = String(marca || "").trim();
  const tipoLimpo = String(tipo || "").trim().toLowerCase();
  const anoNumero = Number(ano);
  const precoNumero = Number(preco);
  const imagemLimpa = String(imagem || "").trim();
  const anoAtual = new Date().getFullYear();

  if (nomeLimpo.length < 2 || nomeLimpo.length > 200) {
    return res.status(400).json({ erro: "Name is required and must be between 2 and 200 characters." });
  }

  if (marcaLimpa.length < 2 || marcaLimpa.length > 200) {
    return res.status(400).json({ erro: "House is required and must be between 2 and 200 characters." });
  }

  if (!tiposValidos.includes(tipoLimpo)) {
    return res.status(400).json({ erro: "Invalid style." });
  }

  if (!Number.isInteger(anoNumero) || anoNumero < 1800 || anoNumero > anoAtual) {
    return res.status(400).json({ erro: `Invalid year. Enter a year between 1800 and ${anoAtual}.` });
  }

  if (!Number.isFinite(precoNumero) || precoNumero <= 0) {
    return res.status(400).json({ erro: "Invalid price. The price must be greater than zero." });
  }

  // Validates the image sent by the client.
  if (imagemLimpa && !/^data:image\/(png|jpe?g|webp);base64,/.test(imagemLimpa)) {
    return res.status(400).json({ erro: "Invalid image. Use PNG, JPG or WebP." });
  }

  if (imagemLimpa.length > 8_000_000) {
    return res.status(400).json({ erro: "Image is too large. Choose a smaller image." });
  }

  req.body = {
    nome: nomeLimpo,
    marca: marcaLimpa,
    tipo: tipoLimpo,
    ano: anoNumero,
    preco: precoNumero,
    imagem: imagemLimpa || null,
  };

  next();
}

// Creates the image column automatically if it is missing from an older table.
async function garantirColunaImagem() {
  const [colunas] = await pool.execute("SHOW COLUMNS FROM champagnes LIKE 'imagem'");

  if (colunas.length === 0) {
    await pool.execute("ALTER TABLE champagnes ADD COLUMN imagem LONGTEXT NULL AFTER preco");
  }
}

app.get("/api/estado", async (req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.status(200).json({ estado: "ok", baseDados: "ligada" });
  } catch (erro) {
    console.error("MySQL connection error:", erro.code, erro.message);
    res.status(500).json({ estado: "erro", erro: "Could not connect to the database." });
  }
});

app.get("/api/champagnes", async (req, res) => {
  try {
    const [champagnes] = await pool.execute("SELECT * FROM champagnes ORDER BY id ASC");
    res.status(200).json(champagnes);
  } catch (erro) {
    console.error("Error listing champagnes:", erro.code, erro.message);
    res.status(500).json({ erro: "Error listing champagnes." });
  }
});

app.get("/api/champagnes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [champagnes] = await pool.execute("SELECT * FROM champagnes WHERE id = ?", [id]);

    if (champagnes.length === 0) {
      return res.status(404).json({ erro: "Champagne not found." });
    }

    res.status(200).json(champagnes[0]);
  } catch (erro) {
    res.status(500).json({ erro: "Error finding champagne." });
  }
});

app.post("/api/champagnes", validarChampagne, async (req, res) => {
  try {
    const { nome, marca, tipo, ano, preco, imagem } = req.body;
    const query = `
      INSERT INTO champagnes (nome, marca, tipo, ano, preco, imagem)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [resultado] = await pool.execute(query, [nome, marca, tipo, ano, preco, imagem]);

    res.status(201).json({
      mensagem: "Champagne created successfully.",
      id: resultado.insertId,
    });
  } catch (erro) {
    res.status(500).json({ erro: "Error creating champagne." });
  }
});

app.put("/api/champagnes/:id", validarChampagne, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, marca, tipo, ano, preco, imagem } = req.body;

    const [champagnes] = await pool.execute("SELECT * FROM champagnes WHERE id = ?", [id]);
    if (champagnes.length === 0) {
      return res.status(404).json({ erro: "Champagne not found." });
    }

    const query = `
      UPDATE champagnes
      SET nome = ?, marca = ?, tipo = ?, ano = ?, preco = ?, imagem = ?
      WHERE id = ?
    `;
    await pool.execute(query, [nome, marca, tipo, ano, preco, imagem, id]);

    res.status(200).json({
      mensagem: "Champagne updated successfully.",
      dados: { id, nome, marca, tipo, ano, preco, imagem },
    });
  } catch (erro) {
    res.status(500).json({ erro: "Error updating champagne." });
  }
});

app.patch("/api/champagnes/:id/favorito", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [champagnes] = await pool.execute("SELECT * FROM champagnes WHERE id = ?", [id]);

    if (champagnes.length === 0) {
      return res.status(404).json({ erro: "Champagne not found." });
    }

    const novoValor = !champagnes[0].favorito;
    await pool.execute("UPDATE champagnes SET favorito = ? WHERE id = ?", [novoValor, id]);

    res.status(200).json({ mensagem: "Favorite updated successfully.", favorito: novoValor });
  } catch (erro) {
    res.status(500).json({ erro: "Error updating favorite." });
  }
});

app.delete("/api/champagnes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [champagnes] = await pool.execute("SELECT * FROM champagnes WHERE id = ?", [id]);

    if (champagnes.length === 0) {
      return res.status(404).json({ erro: "Champagne not found." });
    }

    await pool.execute("DELETE FROM champagnes WHERE id = ?", [id]);
    res.status(200).json({ mensagem: "Champagne deleted successfully." });
  } catch (erro) {
    res.status(500).json({ erro: "Error deleting champagne." });
  }
});

app.use((req, res) => {
  res.status(404).json({ erro: "Route not found." });
});

async function iniciarServidor() {
  try {
    await garantirColunaImagem();

    const server = app.listen(PORT, "localhost", () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

    server.on("error", (erro) => {
      console.error("Error starting server:", erro.code, erro.message);
    });
  } catch (erro) {
    console.error("Error preparing server:", erro.code, erro.message);
    process.exit(1);
  }
}

iniciarServidor();
