const fs = require('fs');

const users = JSON.parse(fs.readFileSync('public/mock/users.json'));
let positions = JSON.parse(fs.readFileSync('public/mock/positions.json'));
let ranks = JSON.parse(fs.readFileSync('public/mock/ranks.json'));

let posIdCounter = positions.length + 1;
let rankIdCounter = ranks.length + 1;

users.forEach(u => {
    // Rank logic
    let r = ranks.find(x => x.name.toLowerCase() === u.pangkat.toLowerCase());
    if(!r) {
        r = { id: `RK-${rankIdCounter++}`, name: u.pangkat, golongan: u.golongan, ruang: u.ruang, description: "-" };
        ranks.push(r);
    }
    u.pangkat_id = r.id;

    // Position logic
    let p = positions.find(x => x.name.toLowerCase() === u.jabatan.toLowerCase());
    if(!p) {
        p = { id: `P-${posIdCounter++}`, name: u.jabatan, type: "struktural", level: u.level, sub_level: u.sub_level, status: "active" };
        positions.push(p);
    }
    u.jabatan_id = p.id;

    // Remove legacy fields
    delete u.pangkat;
    delete u.golongan;
    delete u.ruang;
    delete u.jabatan;
    delete u.level;
    delete u.sub_level;

    // Add media
    u.profile_img = null;
    u.signature_img = null;
});

fs.writeFileSync('public/mock/users.json', JSON.stringify(users, null, 4));
fs.writeFileSync('public/mock/positions.json', JSON.stringify(positions, null, 4));
fs.writeFileSync('public/mock/ranks.json', JSON.stringify(ranks, null, 4));

console.log('Migration complete!');
