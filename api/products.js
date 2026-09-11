const { query } = require('../lib/db');
const { getSession } = require('../lib/auth');

function rowToProduct(r) {
  return {
    id: r.id,
    slug: r.slug,
    cat: r.cat,
    name: r.name,
    contenance: r.contenance,
    desc: r.description,
    benefices: r.benefices || [],
    usage: r.usage_instructions,
    precautions: r.precautions,
    ingredients: r.ingredients,
    pao: r.pao,
    lot: r.lot,
    source: r.source,
    note: r.note,
    matched: r.matched,
    photo: r.photo,
    ean: r.ean,
    pcb: r.pcb
  };
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const { rows } = await query('SELECT * FROM products ORDER BY sort_order ASC, id ASC');
    res.status(200).json(rows.map(rowToProduct));
    return;
  }

  if (req.method === 'PUT') {
    const session = getSession(req);
    if (!session) {
      res.status(401).json({ error: 'Non authentifié.' });
      return;
    }

    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    }
    const p = body || {};
    if (!p.id) {
      res.status(400).json({ error: 'id manquant.' });
      return;
    }

    const pcb = p.pcb === '' || p.pcb === null || p.pcb === undefined ? null : Number(p.pcb);

    const { rows } = await query(
      `UPDATE products SET
        cat = $1,
        name = $2,
        contenance = $3,
        description = $4,
        benefices = $5::jsonb,
        usage_instructions = $6,
        precautions = $7,
        ingredients = $8,
        pao = $9,
        lot = $10,
        source = $11,
        note = $12,
        matched = $13,
        photo = $14,
        ean = $15,
        pcb = $16
      WHERE id = $17
      RETURNING *`,
      [
        p.cat,
        p.name,
        p.contenance || '',
        p.desc || '',
        JSON.stringify(p.benefices || []),
        p.usage || '',
        p.precautions || '',
        p.ingredients || '',
        p.pao || '',
        p.lot || '',
        p.source || '',
        p.note || '',
        !!p.matched,
        p.photo || null,
        p.ean || '',
        pcb,
        p.id
      ]
    );

    if (!rows.length) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    res.status(200).json(rowToProduct(rows[0]));
    return;
  }

  res.status(405).json({ error: 'Méthode non autorisée' });
};
