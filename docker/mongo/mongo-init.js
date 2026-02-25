db = db.getSiblingDB('challenge-cards');

db.createUser({
  user: 'challenge_user',
  pwd: 'challenge_password',
  roles: [{ role: 'readWrite', db: 'challenge-cards' }],
});

db.createCollection('app_configs');
db.app_configs.insertOne({
  adsEnabled: true,
  skipLimit: 3,
  contentVersion: 1,
  minAppVersion: '1.0.0',
  createdAt: new Date(),
  updatedAt: new Date(),
});

db.createCollection('admin_users');
db.createCollection('packs');
db.createCollection('cards');

db.packs.createIndex({ slug: 1 }, { unique: true });
db.packs.createIndex({ mode: 1, isActive: 1 });
db.packs.createIndex({ sortOrder: 1 });

db.cards.createIndex({ packId: 1, status: 1 });
db.cards.createIndex({ ageRating: 1, isActive: 1 });

print('MongoDB initialization complete for challenge-cards database.');
