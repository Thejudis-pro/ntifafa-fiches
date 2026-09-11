const fs = require('fs');
const path = require('path');
const { query } = require('../lib/db');

function slugify(s) {
  return s
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main() {
  const file = path.join(__dirname, '..', 'data', 'products.json');
  const products = JSON.parse(fs.readFileSync(file, 'utf8'));

  await query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      cat TEXT NOT NULL,
      name TEXT NOT NULL,
      contenance TEXT DEFAULT '',
      description TEXT DEFAULT '',
      benefices JSONB DEFAULT '[]'::jsonb,
      usage_instructions TEXT DEFAULT '',
      precautions TEXT DEFAULT '',
      ingredients TEXT DEFAULT '',
      pao TEXT DEFAULT '',
      lot TEXT DEFAULT '',
      source TEXT DEFAULT '',
      note TEXT DEFAULT '',
      matched BOOLEAN DEFAULT false,
      photo TEXT,
      ean TEXT DEFAULT '',
      pcb INTEGER,
      sort_order INTEGER
    )
  `);

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const slug = slugify(p.name);
    const pcb = p.pcb === '' || p.pcb === null || p.pcb === undefined ? null : Number(p.pcb);

    await query(
      `INSERT INTO products (
        slug, cat, name, contenance, description, benefices,
        usage_instructions, precautions, ingredients, pao, lot,
        source, note, matched, photo, ean, pcb, sort_order
      ) VALUES (
        $1, $2, $3, $4, $5, $6::jsonb,
        $7, $8, $9, $10, $11,
        $12, $13, $14, $15, $16, $17, $18
      )
      ON CONFLICT (slug) DO UPDATE SET
        cat = EXCLUDED.cat,
        name = EXCLUDED.name,
        contenance = EXCLUDED.contenance,
        description = EXCLUDED.description,
        benefices = EXCLUDED.benefices,
        usage_instructions = EXCLUDED.usage_instructions,
        precautions = EXCLUDED.precautions,
        ingredients = EXCLUDED.ingredients,
        pao = EXCLUDED.pao,
        lot = EXCLUDED.lot,
        source = EXCLUDED.source,
        note = EXCLUDED.note,
        matched = EXCLUDED.matched,
        photo = EXCLUDED.photo,
        ean = EXCLUDED.ean,
        pcb = EXCLUDED.pcb,
        sort_order = EXCLUDED.sort_order`,
      [
        slug,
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
        i
      ]
    );
  }

  console.log('Migrated ' + products.length + ' products into the "products" table.');
  process.exit(0);
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
