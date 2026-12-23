const $ = id => document.getElementById(id);
const app = $("app"), menu = $("menu-redes");
let A, J;
const JANK = ["Pulido", "Rarillo", "Jank encantador", "Muy jank", "Caos 64"];
const slug = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = v => v === "" || v == null ? null : Number(v);
const prom = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
const fmt = n => n == null ? "-" : n.toFixed(1);
const media = j => prom(j.notas.filter(n => n != null));
const dif = j => j.notas.includes(null) ? -1 : Math.abs(j.notas[0] - j.notas[1]);
const fecha = f => (f || "").split("-").reverse().join("/");
const enlace = (url, texto) => `<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;
const avatar = i => A["avatar" + (i + 1)] ? `<img class="avatar" src="${A["avatar" + (i + 1)]}" alt="">` : `<span class="avatar j${i}"></span>`;
const notas = j => j.notas.map((n, i) => n == null ? "" : `<span class="par">${avatar(i)}${A.jugadores[i]}: <b>${n}</b></span>`).join(" ");
const portada = j => j.portada ? `<img class="portada" src="${j.portada}" alt="Portada de ${j.titulo}" loading="lazy">` : `<div class="portada"></div>`;
const chapa = j => dif(j) >= 2 ? `<span class="chapa">¡Debate!</span>` : "";
const cartucho = j => `<a class="cartucho" href="#juego-${j.id}"><div class="etiqueta">${portada(j)}<div><h3>${j.titulo}</h3><p>${j.consola}</p><p>${notas(j)}</p>${chapa(j)}</div></div></a>`;
const rejilla = l => `<div class="rejilla">${l.map(cartucho).join("")}</div>`;
const caja = (t, c) => `<div class="caja"><h3>${t}</h3>${c}</div>`;
const redes = () => A.redes.map(r => `<li>${r.url ? enlace(r.url, r.nombre) : r.nombre + " (muy pronto)"}</li>`).join("");

function inicio() {
  const marcados = J.filter(j => j.destacado);
  const twitch = A.redes.find(r => r.nombre === "Twitch" && r.url)?.url || "https://twitch.tv/jankstation64";
  return `<h1>Juegos retro a dos mandos</h1><p>Jugamos juntos y puntuamos por separado.</p>
  ${J.length ? `<h2>Destacados</h2>${rejilla(marcados.length ? marcados : J.slice(0, 3))}` : ""}
  <div class="columnas"><section><h2>Últimas reviews</h2>${J.slice(0, 6).map(j => `<div class="post">${portada(j)}<div><h3><a href="#juego-${j.id}">${j.titulo}</a></h3><p>${fecha(j.fecha)}, ${j.consola}</p><p>${j.resumen || ""}</p><p>${notas(j)} ${chapa(j)}</p></div></div>`).join("") || "<p>La primera review está en camino.</p>"}
  <p><a href="#videojuegos">Ver todo el catálogo</a></p></section>
  <aside>${caja("Quiénes somos", A.jugadores.map((n, i) => `<p>${avatar(i)}${n}</p>`).join(""))}
  ${caja("En directo", `<p>Jugamos en directo y luego subimos la review aquí.</p><p>${A.horario || "Horario por anunciar."}</p>${enlace(twitch, "Ver en Twitch")}`)}
  ${A.proximos?.length ? caja("Próximos juegos", `<ul>${A.proximos.map(p => `<li>${p}</li>`).join("")}</ul>`) : ""}
  ${caja("Síguenos", `<ul>${redes()}</ul>`)}
  ${A.email ? caja("Contacto", `<a href="mailto:${A.email}">${A.email}</a>`) : ""}</aside></div>`;
}

const opciones = (todas, l) => `<option value="">${todas}</option>` + l.map(x => `<option>${x}</option>`).join("");
const unicos = l => [...new Set(l.filter(Boolean))];
function catalogo() {
  return `<h1>Videojuegos</h1><div class="filtros">
  <input id="buscar" type="search" placeholder="Buscar un juego" aria-label="Buscar un juego">
  <select id="consola" aria-label="Consola">${opciones("Todas las consolas", unicos(J.map(j => j.consola)))}</select>
  <select id="autor" aria-label="Quién lo puntúa">${opciones("Todas las reviews", [...A.jugadores, "Conjuntas"])}</select>
  <select id="tag" aria-label="Etiqueta">${opciones("Todas las etiquetas", unicos(J.flatMap(j => j.tags || [])))}</select>
  <select id="orden" aria-label="Orden"><option value="fecha">Más recientes</option><option value="mejor">Mejor nota</option><option value="peor">Peor nota</option><option value="debate">Mayor desacuerdo</option></select>
  </div><div id="resultados"></div>`;
}
function filtrar() {
  const v = id => $(id).value, a = v("autor"), i = A.jugadores.indexOf(a);
  const r = J.filter(j => j.titulo.toLowerCase().includes(v("buscar").toLowerCase())
    && (!v("consola") || j.consola === v("consola")) && (!v("tag") || j.tags?.includes(v("tag")))
    && (!a || (i < 0 ? !j.notas.includes(null) : j.notas[i] != null && j.notas[1 - i] == null)));
  const o = { mejor: (x, y) => media(y) - media(x), peor: (x, y) => media(x) - media(y), debate: (x, y) => dif(y) - dif(x) }[v("orden")];
  if (o) r.sort(o);
  $("resultados").innerHTML = r.length ? rejilla(r) : "<p>No hay juegos con esos filtros.</p>";
}

function review(j, k) {
  const lista = l => `<ul>${(l || []).map(x => `<li>${x}</li>`).join("")}</ul>`;
  const datos = [j.consola, j.anio, j.modo, fecha(j.fecha), j.horas && j.horas + " horas", j.completado && "Completado"].filter(Boolean).join(", ");
  const otro = (x, t) => x ? `<a href="#juego-${x.id}">${t}: ${x.titulo}</a>` : "";
  return `<article><h1>${j.titulo}</h1><p>${datos}</p>${portada(j)}
  ${(j.texto || "").split(/\n+/).map(p => `<p>${p}</p>`).join("")}
  ${j.frase ? `<blockquote>${j.frase}</blockquote>` : ""}
  <h3>Lo bueno</h3>${lista(j.bueno)}<h3>Lo malo</h3>${lista(j.malo)}
  <div class="caja"><p>${notas(j)} ${chapa(j)}</p>${j.notas.includes(null) ? "" : `<p>Nota Jankstation64: <b>${fmt(media(j))}</b></p>`}
  ${j.jank ? `<p>Jankómetro: ${"■".repeat(j.jank)}${"□".repeat(5 - j.jank)} ${JANK[j.jank - 1]}</p>` : ""}</div>
  <p>${(j.tags || []).map(t => `<a class="tag" href="#videojuegos" data-tag="${t}">#${t}</a>`).join(" ")}</p>
  <p>${j.video ? enlace(j.video, "Ver el vídeo") : ""} ${j.clip ? enlace(j.clip, "Ver el momento clip") : ""}</p>
    <p>${otro(J[k - 1], "Más nueva")}</p><p>${otro(J[k + 1], "Más antigua")}</p><p><a href="#videojuegos">Volver a videojuegos</a></p></article>`;
}

function estadisticas() {
  if (!J.length) return "<h1>Estadísticas</h1><p>Aparecerán con la primera review.</p>";
  const m = [0, 1].map(i => prom(J.map(j => j.notas[i]).filter(n => n != null)));
  const pique = J.filter(j => dif(j) > 0).sort((a, b) => dif(b) - dif(a))[0];
  const reina = unicos(J.map(j => j.consola)).map(c => [c, J.filter(j => j.consola === c).length]).sort((a, b) => b[1] - a[1])[0];
  const exigente = m.includes(null) || m[0] === m[1] ? "Todavía no hay un exigente claro." : `El exigente del dúo es ${A.jugadores[m[0] < m[1] ? 0 : 1]}.`;
  return `<h1>Estadísticas</h1>${caja("¿Quién es más duro?", A.jugadores.map((n, i) => `<p>${avatar(i)}${n}: media de ${fmt(m[i])}</p>`).join("") + `<p>${exigente}</p>`)}
  ${caja("Mayor desacuerdo", pique ? `<a href="#juego-${pique.id}">${pique.titulo}</a> (${dif(pique)} puntos)` : "Ninguno todavía.")}
  ${caja("Consola reina", `${reina[0]} (${reina[1]} reviews)`)}<h2>Top 3 del canal</h2>${rejilla([...J].sort((a, b) => media(b) - media(a)).slice(0, 3))}`;
}

let tagPendiente = "";
function pintar() {
  const ruta = location.hash.slice(1) || "inicio";
  const k = J.findIndex(j => "juego-" + j.id === ruta), j = J[k];
  app.innerHTML = j ? review(j, k) : ruta === "videojuegos" ? catalogo() : ruta === "estadisticas" ? estadisticas() : inicio();
  document.title = (j ? j.titulo + " | " : "") + "Jankstation64";
  if (ruta === "videojuegos") {
    $("tag").value = tagPendiente; tagPendiente = "";
    app.querySelectorAll("input,select").forEach(e => e.oninput = filtrar);
    filtrar();
  }
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + (j ? "videojuegos" : ruta) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}

document.addEventListener("click", e => {
  if (e.target.dataset?.tag) tagPendiente = e.target.dataset.tag;
  if (!menu.contains(e.target) || e.target.closest("a")) menu.open = false;
});
const tele = () => { try { return localStorage.getItem("sinTele"); } catch { return null; } };
document.body.classList.toggle("sin-tele", tele() === "1");
$("crt").onclick = () => { const s = document.body.classList.toggle("sin-tele"); try { localStorage.setItem("sinTele", s ? "1" : "0"); } catch {} };
const KONAMI = "ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a";
let teclas = [];
document.addEventListener("keydown", e => {
  if (e.key === "Escape") menu.open = false;
  teclas = [...teclas, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10);
  if (teclas.join() === KONAMI) document.body.classList.toggle("secreto");
});

// rellena desde ScreenScraper lo que hayáis dejado vacío
async function completar() {
  for (const j of J.filter(j => !j.portada || !j.anio || !j.resumen)) {
    try {
      const q = "/api/juego?" + new URLSearchParams({ titulo: j.titulo, consola: j.consola });
      const r = await fetch(q);
      if (!r.ok) continue;
      const d = await r.json();
      j.anio ||= d.anio; j.resumen ||= d.resumen;
      if (!j.portada && d.portada) j.portada = q + "&img=1";
      pintar();
    } catch {}
  }
}

const leer = f => fetch(f, { cache: "no-cache" }).then(r => r.json());
Promise.all([leer("data/juegos.json"), leer("data/ajustes.json")]).then(([juegos, a]) => {
  A = { ...a, jugadores: [a.jugador1 || "Jugador 1", a.jugador2 || "Jugador 2"], redes: a.redes || [] };
  J = juegos.map(j => ({ ...j, id: slug(j.titulo), notas: [num(j.nota1), num(j.nota2)] })).sort((x, y) => (y.fecha || "").localeCompare(x.fecha || ""));
  $("lista-redes").innerHTML = redes();
  addEventListener("hashchange", pintar);
  pintar();
  completar();
}).catch(() => app.innerHTML = "<p>No se han podido cargar las reviews. Si has abierto el archivo con doble clic, entra en la web publicada.</p>");
