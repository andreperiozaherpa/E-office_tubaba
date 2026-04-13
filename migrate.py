import json

with open('public/mock/users.json') as f:
    users = json.load(f)
with open('public/mock/positions.json') as f:
    positions = json.load(f)
with open('public/mock/ranks.json') as f:
    ranks = json.load(f)

pos_id_counter = len(positions) + 1
rank_id_counter = len(ranks) + 1

for u in users:
    r = next((x for x in ranks if x['name'].lower() == u['pangkat'].lower()), None)
    if not r:
        r = { 'id': f'RK-{rank_id_counter}', 'name': u['pangkat'], 'golongan': u['golongan'], 'ruang': u['ruang'], 'description': '-' }
        ranks.append(r)
        rank_id_counter += 1
    u['pangkat_id'] = r['id']

    p = next((x for x in positions if x['name'].lower() == u['jabatan'].lower()), None)
    if not p:
        p = { 'id': f'P-{pos_id_counter}', 'name': u['jabatan'], 'type': 'struktural', 'level': u['level'], 'sub_level': u['sub_level'], 'status': 'active' }
        positions.append(p)
        pos_id_counter += 1
    u['jabatan_id'] = p['id']

    for field in ['pangkat', 'golongan', 'ruang', 'jabatan', 'level', 'sub_level']:
        if field in u:
            del u[field]

    u['profile_img'] = None
    u['signature_img'] = None

with open('public/mock/users.json', 'w') as f:
    json.dump(users, f, indent=4)
with open('public/mock/positions.json', 'w') as f:
    json.dump(positions, f, indent=4)
with open('public/mock/ranks.json', 'w') as f:
    json.dump(ranks, f, indent=4)

print('Migration complete!')
