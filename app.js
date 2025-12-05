const URL_CONFIG =
  "https://script.google.com/macros/s/AKfycbzvjGiBDF5CK6qckkZLlIc061h2HXYc7ViEvQ8wluhIMpV-X_G7tTrEiWbF675vlKcOHw/exec";

const CHAVE_LOCAL_VA = "calcAcerto_va";

/* --------- DARK MODE PELO SISTEMA --------- */
function aplicarTemaSistema() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  if (media.matches) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

function observarMudancaTemaSistema() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  aplicarTemaSistema();
  if (media.addEventListener) {
    media.addEventListener("change", aplicarTemaSistema);
  } else if (media.addListener) {
    media.addListener(aplicarTemaSistema);
  }
}

/* --------- TOAST --------- */
function mostrarToast(msg) {
  const t = document.getElementById("toast");
  const txt = document.getElementById("toast-text");
  if (!t || !txt) return;
  txt.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 3000);
}

/* --------- LOGIN --------- */

const CHAVE_LOCAL_PERFIL = "calcAcerto_perfil";
const CHAVE_LOCAL_MATRICULA = "calcAcerto_matricula";

function abrirLogin() {
  const loginModal = document.getElementById("loginModal");
  const loginError = document.getElementById("loginError");
  const inputMatricula = document.getElementById("matricula");

  if (!loginModal) return;
  if (loginError) loginError.textContent = "";

  loginModal.classList.remove("hidden");
  loginModal.classList.add("flex");

  if (inputMatricula) inputMatricula.focus();
}

function fecharLogin() {
  const loginModal = document.getElementById("loginModal");
  if (!loginModal) return;
  loginModal.classList.add("hidden");
  loginModal.classList.remove("flex");
}

function inicializarLogin() {
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const inputMatricula = document.getElementById("matricula");
  const inputSenha = document.getElementById("senha");

  if (!loginForm) return;

  loginForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (loginError) loginError.textContent = "";

    const matricula = inputMatricula?.value.trim();
    const senha = inputSenha?.value.trim();

    if (!matricula || !senha) {
      if (loginError) loginError.textContent = "Informe matrícula e senha.";
      return;
    }

    try {
      const resp = await fetch(URL_CONFIG, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          matricula,
          senha
        })
      });

      const data = await resp.json(); // [web:228][web:234]

      if (!data.ok) {
        if (loginError) {
          if (data.erro === "usuario_nao_encontrado") {
            loginError.textContent = "Usuário não encontrado.";
          } else if (data.erro === "senha_incorreta") {
            loginError.textContent = "Senha incorreta.";
          } else {
            loginError.textContent = "Erro ao fazer login.";
          }
        }
        return;
      }

      // sucesso
      fecharLogin();
      localStorage.setItem(CHAVE_LOCAL_PERFIL, data.perfil || "");
      localStorage.setItem(CHAVE_LOCAL_MATRICULA, matricula);

      // aqui depois você decide o que fazer por perfil
      // if (data.perfil === "criador") { ... }

    } catch (err) {
      console.error(err);
      if (loginError) loginError.textContent = "Falha de conexão.";
    }
  });
}

/* --------- VERSÃO / INTERNET --------- */
function carregarVersao() {
  const el = document.getElementById("infoVersao");
  const vaLocal = localStorage.getItem(CHAVE_LOCAL_VA);
  let respondeu = false;

  if (el && vaLocal) {
    el.textContent = "Atualização local: " + vaLocal;
  }

  if (!navigator.onLine) {
    mostrarToast("Sem acesso à internet");
    return;
  }

  setTimeout(() => {
    if (!respondeu) mostrarToast("Sem acesso à internet");
  }, 4000);

  fetch(URL_CONFIG)
    .then((r) => r.json())
    .then((data) => {
      respondeu = true;
      if (!data.va) return;

      const vaBD = String(data.va);
      const vaSalvo = localStorage.getItem(CHAVE_LOCAL_VA);

      if (!vaSalvo || vaSalvo !== vaBD) {
        localStorage.setItem(CHAVE_LOCAL_VA, vaBD);
      }

      if (el) {
        el.textContent = "Atualização: " + vaBD;
      }
    })
    .catch(() => {
      mostrarToast("Sem acesso à internet");
    });
}

/* --------- BOOT --------- */
window.addEventListener("load", () => {
  observarMudancaTemaSistema();
  carregarVersao();
  inicializarLogin();
  abrirLogin(); // por enquanto sempre abre; depois pode checar se já tem sessão
});