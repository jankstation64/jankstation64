// Las claves se guardan en Vercel (Environment Variables), nunca en GitHub
const limpio = t => (t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const elegir = (l, campo, orden) => orden.map(v => l?.find(x => x[campo] === v)).find(Boolean) || l?.[0];

module.exports = async (req, res) => {
  const { titulo, consola, img } = req.query;
  const e = process.env;
  if (!e.SS_DEVID || !e.SS_DEVPASSWORD) return res.status(503).json({ error: "Faltan las claves de ScreenScraper" });
  if (!titulo) return res.status(400).json({ error: "Falta el título" });
  const q = new URLSearchParams({ devid: e.SS_DEVID, devpassword: e.SS_DEVPASSWORD, softname: "jankstation64",
    ssid: e.SS_USER || "", sspassword: e.SS_PASSWORD || "", output: "json", recherche: titulo });
  try {
    const datos = await (await fetch("https://api.screenscraper.fr/api2/jeuRecherche.php?" + q)).json();
    const todos = (datos.response?.jeux || []).filter(j => j.noms);
    const juego = todos.find(j => limpio(j.systeme?.text).includes(limpio(consola))) || (consola ? null : todos[0]);
    if (!juego) return res.status(404).json({ error: "No encontrado" });
    const portada = elegir(juego.medias?.filter(m => m.type === "box-2D"), "region", ["sp", "eu", "wor", "us"]);
    res.setHeader("Cache-Control", "s-maxage=2592000");
    if (img) {
      // la imagen pasa por aquí porque su dirección original lleva las claves
      if (!portada) return res.status(404).end();
      const r = await fetch(portada.url);
      res.setHeader("Content-Type", r.headers.get("content-type") || "image/png");
      return res.status(r.status).send(Buffer.from(await r.arrayBuffer()));
    }
    res.status(200).json({
      anio: elegir(juego.dates, "region", ["sp", "eu", "wor", "us"])?.text?.slice(0, 4) || "",
      resumen: elegir(juego.synopsis, "langue", ["es", "en"])?.text || "",
      portada: !!portada
    });
  } catch {
    res.status(502).json({ error: "ScreenScraper no responde" });
  }
};
