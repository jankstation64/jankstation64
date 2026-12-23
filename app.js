const $ = id => document.getElementById(id);
const app = $("app"), menu = $("menu-redes");
let A, J, V, G, autorPendiente = "";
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
const cartucho = j => `<a class="cartucho" href="#juego-${j.id}"><div class="etiqueta">${portada(j)}<div><h3>${j.titulo}</h3><p>${j.consola}</p><p class="media">${fmt(media(j))}</p><p>${notas(j)}</p>${chapa(j)}</div></div></a>`;
const rejilla = l => `<div class="rejilla">${l.map(cartucho).join("")}</div>`;
const twitch = () => A.redes.find(r => r.nombre === "Twitch" && r.url)?.url || "https://twitch.tv/jankstation64";
const parrafos = t => (t || "").split(/\n+/).filter(Boolean).map(p => p.startsWith("## ") ? `<h2 id="s-${slug(p.slice(3))}">${p.slice(3)}</h2>` : `<p>${p}</p>`).join("");
const videos = l => `<ul>${l.map(v => { const j = J.find(x => x.titulo === v.juego); return `<li>${enlace(v.url, v.titulo)} (${v.tipo || "Vídeo"})${j ? `, <a href="#juego-${j.id}">review de ${j.titulo}</a>` : ""}</li>`; }).join("")}</ul>`;
const guias = l => `<ul>${l.map(g => `<li><a href="#guia-${g.id}">${g.titulo}</a>${g.autor ? ", por " + g.autor : ""} ${(g.tags || []).map(t => "#" + t).join(" ")}</li>`).join("")}</ul>`;
const caja = (t, c) => `<div class="caja"><h3>${t}</h3>${c}</div>`;
const redes = () => A.redes.filter(r => r.url).map(r => `<li>${enlace(r.url, r.nombre)}</li>`).join("");

function inicio() {
  const marcados = J.filter(j => j.destacado), m = [0, 1].map(i => prom(J.map(j => j.notas[i]).filter(n => n != null)));
  const pique = J.filter(j => dif(j) > 0).sort((a, b) => dif(b) - dif(a))[0];
  return `<section class="hero"><h1>Dos amigos, dos mandos y juegos retro</h1><p>${A.jugadores.join(" y ")} juegan juntos y puntúan por separado.</p>
  <p><a class="boton" href="${twitch()}" target="_blank" rel="noopener">Ver en Twitch</a></p><p>${A.horario || ""}</p>
  ${A.jugando ? caja("Qué estamos jugando ahora", `<p>${A.jugando}</p>`) : ""}
  ${A.proximos?.length ? caja("Próximos juegos", `<ul>${A.proximos.map(p => `<li>${p}</li>`).join("")}</ul>`) : ""}</section>
  ${marcados.length ? `<h2>Destacados</h2>${rejilla(marcados)}` : ""}
  <h2>Últimas reviews</h2>${J.length ? rejilla(J.slice(0, 6)) : "<p>Todavía no hay reviews.</p>"}<p><a href="#videojuegos">Ver todas las reviews</a></p>
  ${J.length ? caja("Marcador del dúo", `<p>Juegos: <b>${J.length}</b></p>${A.jugadores.map((n, i) => `<p>${avatar(i)}${n}: media <b>${fmt(m[i])}</b></p>`).join("")}${pique ? `<p>Mayor pelea: <a href="#juego-${pique.id}">${pique.titulo}</a></p>` : ""}<p><a href="#estadisticas">Ver más estadísticas</a></p>`) : ""}
  ${V.length ? `<h2>Últimos vídeos y clips</h2>${videos(V.slice(0, 3))}` : ""}${G.length ? `<h2>Guías recientes</h2>${guias(G.slice(0, 3))}` : ""}`;
}
function nosotros() {
  return `<h1>Nosotros</h1>${parrafos(A.historia)}<div class="duo">${A.jugadores.map((n, i) => { const k = i + 1; return `<div class="bloque p${i}"><h2>${avatar(i)}${n}</h2>${parrafos(A["bio" + k])}
  ${A["consola" + k] ? `<p>Consola favorita: ${A["consola" + k]}</p>` : ""}${A["mania" + k] ? `<p>Manías: ${A["mania" + k]}</p>` : ""}${A["red" + k] ? `<p>${enlace(A["red" + k], "Su red social")}</p>` : ""}
  <p><a href="#videojuegos" data-autor="Con nota de ${n}">Ver todas las reviews de ${n}</a></p></div>`; }).join("")}</div>
  ${A.email ? caja("Contacto", `<a href="mailto:${A.email}">${A.email}</a>`) : ""}`;
}
function verVideos() {
  return `<h1>Vídeos y clips</h1><div class="filtros"><select id="tipo" aria-label="Tipo">${opciones("Todos", unicos(V.map(v => v.tipo)))}</select></div><div id="lista-videos">${videos(V)}</div>`;
}
function guia(g) {
  const indice = (g.texto || "").split(/\n+/).filter(p => p.startsWith("## ")).map(p => `<li><button data-ir="s-${slug(p.slice(3))}">${p.slice(3)}</button></li>`).join("");
  const j = J.find(x => x.titulo === g.juego);
  return `<div class="guia">${indice ? `<aside><ul>${indice}</ul></aside>` : ""}<article><h1>${g.titulo}</h1><p>${g.autor ? "Por " + g.autor : ""} ${(g.tags || []).map(t => "#" + t).join(" ")}</p>${parrafos(g.texto)}${j ? `<p><a href="#juego-${j.id}">Leer la review de ${j.titulo}</a></p>` : ""}<button data-crt>Efecto de tele sí/no</button></article></div>`;
}
const opciones = (todas, l) => `<option value="">${todas}</option>` + l.map(x => `<option>${x}</option>`).join("");
const unicos = l => [...new Set(l.filter(Boolean))];
function catalogo() {
  return `<h1>Reviews</h1><div class="filtros">
  <input id="buscar" type="search" placeholder="Buscar un juego" aria-label="Buscar un juego">
  <select id="consola" aria-label="Consola">${opciones("Todas las consolas", unicos(J.map(j => j.consola)))}</select>
  <select id="autor" aria-label="Quién lo puntúa">${opciones("Todas las reviews", ["Los dos", ...A.jugadores.map(n => "Solo " + n), ...A.jugadores.map(n => "Con nota de " + n)])}</select>
  <select id="tag" aria-label="Etiqueta">${opciones("Todas las etiquetas", unicos(J.flatMap(j => j.tags || [])))}</select>
  <select id="orden" aria-label="Orden"><option value="fecha">Más recientes</option><option value="mejor">Mejor nota</option><option value="peor">Peor nota</option><option value="debate">Mayor desacuerdo</option></select>
  </div><div id="resultados"></div>`;
}
function filtrar() {
  const v = id => $(id).value, a = v("autor"), i = A.jugadores.findIndex(n => a.endsWith(" " + n));
  const r = J.filter(j => j.titulo.toLowerCase().includes(v("buscar").toLowerCase())
    && (!v("consola") || j.consola === v("consola")) && (!v("tag") || j.tags?.includes(v("tag")))
    && (!a || (i < 0 ? !j.notas.includes(null) : j.notas[i] != null && (a.startsWith("Con") || j.notas[1 - i] == null))));
  const o = { mejor: (x, y) => media(y) - media(x), peor: (x, y) => media(x) - media(y), debate: (x, y) => dif(y) - dif(x) }[v("orden")];
  if (o) r.sort(o);
  $("resultados").innerHTML = r.length ? rejilla(r) : "<p>No hay juegos con esos filtros.</p>";
}

function review(j, k) {
  const lista = l => `<ul>${(l || []).map(x => `<li>${x}</li>`).join("")}</ul>`;
  const datos = [j.consola, j.anio, j.modo, fecha(j.fecha), j.horas && j.horas + " horas", j.completado && "Completado"].filter(Boolean).join(", ");
  const otro = (x, t) => x ? `<a href="#juego-${x.id}">${t}: ${x.titulo}</a>` : "";
  return `<article><h1>${j.titulo}</h1><p>${datos}</p>${portada(j)}
  ${parrafos(j.texto)}<div class="duo">${A.jugadores.map((n, i) => { const k = i + 1; return j.notas[i] == null ? "" : `<div class="bloque p${i}"><h2>${avatar(i)}${n}</h2>${parrafos(j["opinion" + k])}${j["bueno" + k]?.length ? "<h3>Lo mejor</h3>" + lista(j["bueno" + k]) : ""}${j["malo" + k]?.length ? "<h3>Lo peor</h3>" + lista(j["malo" + k]) : ""}<p class="media">${j.notas[i]}</p></div>`; }).join("")}</div>
  ${j.frase ? `<blockquote>${j.frase}</blockquote>` : ""}
  ${j.bueno?.length ? "<h3>Lo bueno</h3>" + lista(j.bueno) : ""}${j.malo?.length ? "<h3>Lo malo</h3>" + lista(j.malo) : ""}
  <div class="caja"><p>${chapa(j)}</p><p>Nota JankStation64: <b class="media">${fmt(media(j))}</b></p>
  ${j.jank ? `<p>Jankómetro: ${"■".repeat(j.jank)}${"□".repeat(5 - j.jank)} ${JANK[j.jank - 1]}</p>` : ""}</div>
  <p>${(j.tags || []).map(t => `<a class="tag" href="#videojuegos" data-tag="${t}">#${t}</a>`).join(" ")}</p>
  <p>${j.video ? enlace(j.video, "Ver el vídeo") : ""} ${j.clip ? enlace(j.clip, "Ver el momento clip") : ""}</p>
  <button id="copiar">Copiar enlace</button> <button data-crt>Efecto de tele sí/no</button>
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
  const g = G.find(x => "guia-" + x.id === ruta);
  app.innerHTML = g ? guia(g) : ruta === "nosotros" ? nosotros() : ruta === "videos" ? verVideos() : ruta === "guias" ? `<h1>Guías</h1>${guias(G)}` : j ? review(j, k) : ruta === "videojuegos" ? catalogo() : ruta === "estadisticas" ? estadisticas() : inicio();
  document.body.classList.toggle("lectura", !!(j || g));
  document.title = (j ? j.titulo + " | " : "") + "Jankstation64";
  if (ruta === "videojuegos") {
    $("tag").value = tagPendiente; $("autor").value = autorPendiente; tagPendiente = autorPendiente = "";
    app.querySelectorAll("input,select").forEach(e => e.oninput = filtrar);
    filtrar();
  }
  if (ruta === "videos") $("tipo").onchange = e => $("lista-videos").innerHTML = videos(V.filter(v => !e.target.value || v.tipo === e.target.value));
  if (j) $("copiar").onclick = e => navigator.clipboard.writeText(location.href).then(() => e.target.textContent = "Enlace copiado");
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + (j ? "videojuegos" : ruta) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}

document.addEventListener("click", e => {
  if (e.target.dataset?.autor) autorPendiente = e.target.dataset.autor;
  if (e.target.dataset?.ir) $(e.target.dataset.ir).scrollIntoView();
  if (e.target.dataset?.crt !== undefined) $("crt").onclick();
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

const leer = f => fetch(f, { cache: "no-cache" }).then(r => r.json());
const opcional = f => leer(f).catch(() => []);
Promise.all([leer("data/juegos.json"), leer("data/ajustes.json"), opcional("data/videos.json"), opcional("data/guias.json")]).then(([juegos, a, v, g]) => {
  A = { ...a, jugadores: [a.jugador1 || "Jugador 1", a.jugador2 || "Jugador 2"], redes: a.redes || [] };
  J = juegos.map(j => ({ ...j, id: slug(j.titulo), notas: [num(j.nota1), num(j.nota2)] })).sort((x, y) => (y.fecha || "").localeCompare(x.fecha || ""));
  V = v.filter(x => x.url && x.titulo); G = g.filter(x => x.titulo).map(x => ({ ...x, id: slug(x.titulo) }));
  $("lista-redes").innerHTML = redes(); $("menu-redes").hidden = !redes();
  $("m-videos").hidden = !V.length; $("m-guias").hidden = !G.length; $("m-twitch").href = twitch();
  addEventListener("hashchange", pintar);
  pintar();
}).catch(() => app.innerHTML = "<p>No se han podido cargar las reviews. Si has abierto el archivo con doble clic, entra en la web publicada.</p>");
