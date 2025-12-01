import { db } from './src/config/db.js';

async function migrate() {
    try {
        console.log('Adding gif_file column to photos table...');
        await db.query("ALTER TABLE photos ADD COLUMN gif_file VARCHAR(255) DEFAULT NULL AFTER file_name");
        console.log('Migration successful');
        process.exit(0);
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('Column already exists');
        } else {
            console.error('Migration failed:', error);
        }
        process.exit(1);
    }
}

migrate();
