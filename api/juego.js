// Datos de IGDB. Las claves se guardan en Vercel, nunca en GitHub
const limpio = t => (t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

module.exports = async (req, res) => {
  const { titulo, consola, img } = req.query;
  const id = process.env.IGDB_ID, secreto = process.env.IGDB_SECRET;
  if (!id || !secreto) return res.status(503).json({ error: "Faltan las claves de IGDB" });
  if (!titulo) return res.status(400).json({ error: "Falta el título" });
  try {
    const clave = await (await fetch("https://id.twitch.tv/oauth2/token?" + new URLSearchParams(
      { client_id: id, client_secret: secreto, grant_type: "client_credentials" }), { method: "POST" })).json();
    const juegos = await (await fetch("https://api.igdb.com/v4/games", {
      method: "POST",
      headers: { "Client-ID": id, Authorization: "Bearer " + clave.access_token },
      body: `search "${String(titulo).replace(/["\\;]/g, "")}"; fields name,first_release_date,cover.image_id,platforms.name; limit 20;`
    })).json();
    const c = limpio(consola);
    // primero el título exacto, y siempre de la consola indicada
    const deConsola = juegos.filter(j => !c || j.platforms?.some(p => limpio(p.name).includes(c)));
    const juego = deConsola.find(j => limpio(j.name) === limpio(titulo)) || deConsola[0];
    if (!juego) return res.status(404).json({ error: "No encontrado" });
    const portada = juego.cover && `https://images.igdb.com/igdb/image/upload/t_cover_big/${juego.cover.image_id}.jpg`;
    res.setHeader("Cache-Control", "s-maxage=2592000");
    if (img) {
      if (!portada) return res.status(404).end();
      res.setHeader("Location", portada);
      return res.status(302).end();
    }
    const anio = juego.first_release_date ? String(new Date(juego.first_release_date * 1000).getUTCFullYear()) : "";
    // el resumen de IGDB está en inglés: ese lo escribís vosotros
    res.status(200).json({ anio, resumen: "", portada: !!portada });
  } catch {
    res.status(502).json({ error: "IGDB no responde" });
  }
};
