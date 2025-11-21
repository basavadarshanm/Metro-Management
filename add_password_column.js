// Script to add Password column to Passenger table
const db = require('./db');

async function addPasswordColumn() {
  try {
    console.log('Adding Password column to Passenger table...');
    
    // Check if column already exists
    const [columns] = await db.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'metro_management' 
      AND TABLE_NAME = 'Passenger' 
      AND COLUMN_NAME = 'Password'
    `);
    
    if (columns.length > 0) {
      console.log('Password column already exists!');
      process.exit(0);
    }
    
    // Add the Password column
    await db.query(`
      ALTER TABLE Passenger 
      ADD COLUMN Password VARCHAR(255) NULL
    `);
    
    console.log('✅ Password column added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding Password column:', error);
    process.exit(1);
  }
}

addPasswordColumn();
