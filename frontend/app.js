const API_URL = "/api/champagnes";

const formulario = document.getElementById("form-champagne");
const lista = document.getElementById("lista-champagnes");
const mensagem = document.getElementById("mensagem");
const btnCancelar = document.getElementById("btn-cancelar");
const btnGuardar = document.getElementById("btn-guardar");
const tituloFormulario = document.getElementById("titulo-formulario");
// Field used to upload the champagne image.
const campoImagem = document.getElementById("imagem");
const nomeImagem = document.getElementById("imagem-nome");
const previewImagem = document.getElementById("imagem-preview");
const uploadImagem = document.querySelector(".upload-imagem");
const uploadBotao = document.querySelector(".upload-botao");

let imagemAtual = "";
let urlPreviewImagem = "";

document.getElementById("ano").max = new Date().getFullYear();

function mostrarMensagem(texto, tipo = "sucesso") {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

function limparMensagem() {
  mensagem.textContent = "";
  mensagem.className = "mensagem";
}

function atualizarNomeImagem() {
  const arquivoImagem = campoImagem.files[0];

  if (urlPreviewImagem) {
    URL.revokeObjectURL(urlPreviewImagem);
    urlPreviewImagem = "";
  }

  if (arquivoImagem) {
    urlPreviewImagem = URL.createObjectURL(arquivoImagem);
    previewImagem.src = urlPreviewImagem;
    previewImagem.classList.remove("escondido");
    nomeImagem.textContent = "";
    campoImagem.title = arquivoImagem.name;
    uploadImagem.title = arquivoImagem.name;
    uploadBotao.textContent = "Change";
    uploadImagem.classList.add("tem-imagem");
    return;
  }

  nomeImagem.textContent = "";
  campoImagem.title = imagemAtual ? "Current image saved" : "No file selected";
  uploadImagem.title = imagemAtual ? "Current image saved" : "No file selected";
  previewImagem.src = imagemAtual;
  previewImagem.classList.toggle("escondido", !imagemAtual);
  uploadBotao.textContent = imagemAtual ? "Change" : "Choose image";
  uploadImagem.classList.toggle("tem-imagem", Boolean(imagemAtual));
}

// Keeps browser validation messages in English, regardless of browser language.
formulario.addEventListener("invalid", (evento) => {
  const campo = evento.target;

  if (campo.validity.valueMissing) {
    campo.setCustomValidity("Please fill out this field.");
  } else if (campo.validity.rangeUnderflow) {
    campo.setCustomValidity(`Please enter a value greater than or equal to ${campo.min}.`);
  } else if (campo.validity.rangeOverflow) {
    campo.setCustomValidity(`Please enter a value less than or equal to ${campo.max}.`);
  } else {
    campo.setCustomValidity("Please enter a valid value.");
  }
}, true);

formulario.addEventListener("input", (evento) => {
  evento.target.setCustomValidity("");
});

// Converts the selected image to text so it can be saved in the database.
function lerImagemComoBase64(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();

    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(new Error("Error reading image."));
    leitor.readAsDataURL(arquivo);
  });
}

async function dadosFormulario() {
  const arquivoImagem = campoImagem.files[0];

  if (arquivoImagem && arquivoImagem.size > 6 * 1024 * 1024) {
    throw new Error("Image too large. Choose an image up to 6 MB.");
  }

  // Uses the newly selected image or keeps the current image while editing.
  const imagem = arquivoImagem ? await lerImagemComoBase64(arquivoImagem) : imagemAtual;

  return {
    nome: document.getElementById("nome").value,
    marca: document.getElementById("marca").value,
    tipo: document.getElementById("tipo").value,
    ano: document.getElementById("ano").value,
    preco: document.getElementById("preco").value,
    imagem,
  };
}

function limparFormulario() {
  formulario.reset();
  document.getElementById("champagne-id").value = "";
  imagemAtual = "";
  atualizarNomeImagem();
  btnGuardar.textContent = "Add";
  tituloFormulario.textContent = "Add champagne";
  btnCancelar.classList.add("escondido");
}

async function carregar() {
  try {
    const resposta = await fetch(API_URL);
    const champagnes = await resposta.json();

    if (!resposta.ok) {
      throw new Error(champagnes.erro || "Error loading champagnes.");
    }

    atualizarStats(champagnes);
    mostrarLista(champagnes);
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
}

function atualizarStats(champagnes) {
  const favoritos = champagnes.filter((champagne) => champagne.favorito).length;

  document.getElementById("stat-total").textContent = champagnes.length;
  document.getElementById("stat-favoritos").textContent = favoritos;
}

function mostrarLista(champagnes) {
  if (champagnes.length === 0) {
    lista.innerHTML = `<p class="vazio">There are no champagnes registered yet.</p>`;
    return;
  }

  let html = "";

  for (let indice = 0; indice < champagnes.length; indice++) {
    const champagne = champagnes[indice];
    const estrela = champagne.favorito ? "★" : "☆";
    const classeFavorito = champagne.favorito ? "ativo" : "";
    const preco = Number(champagne.preco).toFixed(2);
    const imagem = champagne.imagem || `imagens/${indice + 1}.jpeg`;
    const htmlImagem = `
      <img
        class="cartao-imagem"
        src="${imagem}"
        alt="Image of ${champagne.nome}"
        onerror="this.closest('.cartao').classList.add('sem-imagem'); this.remove();"
      >
    `;

    html += `
      <article class="cartao">
        ${htmlImagem}
        <div class="cartao-overlay">
          <div class="cartao-info">
            <div class="linha-titulo">
              <h3>${champagne.nome}</h3>
              <span class="badge">${champagne.tipo}</span>
            </div>
            <p>${champagne.marca}</p>
            <p class="meta">${champagne.ano} · ${preco} EUR</p>
          </div>
          <div class="cartao-acoes">
            <button class="btn-icone ${classeFavorito}" onclick="favoritar(${champagne.id})" title="Toggle favorite">${estrela}</button>
            <button class="btn-secundario" onclick="editar(${champagne.id})">Edit</button>
            <button class="btn-perigo" onclick="apagar(${champagne.id})">Delete</button>
          </div>
        </div>
      </article>
    `;
  }

  lista.innerHTML = html;
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparMensagem();

  const id = document.getElementById("champagne-id").value;
  const metodo = id ? "PUT" : "POST";
  const url = id ? `${API_URL}/${id}` : API_URL;

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(await dadosFormulario()),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.erro || "Error saving champagne.");
    }

    mostrarMensagem(resultado.mensagem);
    limparFormulario();
    await carregar();
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
});

btnCancelar.addEventListener("click", () => {
  limparFormulario();
  limparMensagem();
});

async function editar(id) {
  try {
    const resposta = await fetch(`${API_URL}/${id}`);
    const champagne = await resposta.json();

    if (!resposta.ok) {
      throw new Error(champagne.erro || "Error loading champagne.");
    }

    document.getElementById("champagne-id").value = champagne.id;
    document.getElementById("nome").value = champagne.nome;
    document.getElementById("marca").value = champagne.marca;
    document.getElementById("tipo").value = champagne.tipo;
    document.getElementById("ano").value = champagne.ano;
    document.getElementById("preco").value = champagne.preco;
    imagemAtual = champagne.imagem || "";
    campoImagem.value = "";
    atualizarNomeImagem();

    btnGuardar.textContent = "Save changes";
    tituloFormulario.textContent = "Edit champagne";
    btnCancelar.classList.remove("escondido");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
}

async function favoritar(id) {
  try {
    const resposta = await fetch(`${API_URL}/${id}/favorito`, { method: "PATCH" });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.erro || "Error updating favorite.");
    }

    mostrarMensagem(resultado.mensagem);
    await carregar();
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
}

async function apagar(id) {
  const confirmado = confirm("Are you sure you want to delete this champagne?");
  if (!confirmado) return;

  try {
    const resposta = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.erro || "Error deleting champagne.");
    }

    mostrarMensagem(resultado.mensagem);
    await carregar();
  } catch (erro) {
    mostrarMensagem(erro.message, "erro");
  }
}

campoImagem.addEventListener("change", atualizarNomeImagem);

carregar();
