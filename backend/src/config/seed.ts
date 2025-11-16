import bcrypt from 'bcryptjs';
import pool from './database';

const seed = async () => {
  const connection = await pool.getConnection();
  
  try {
    console.log('Seeding database...');

    // Seed departments
    const departments = [
      { code: 'CET', name: 'College of Engineering and Technology', description: 'Engineering programs and technology courses' },
      { code: 'CHATME', name: 'College of Hospitality and Tourism Management Education', description: 'Hospitality and tourism programs' },
      { code: 'STE', name: 'School of Teacher Education', description: 'Teacher education and training programs' },
      { code: 'SBME', name: 'School of Business Management and Entrepreneurship', description: 'Business and entrepreneurship programs' }
    ];

    for (const dept of departments) {
      await connection.query(
        'INSERT IGNORE INTO departments (code, name, description) VALUES (?, ?, ?)',
        [dept.code, dept.name, dept.description]
      );
    }
    console.log('✓ Departments seeded');

    // Get department IDs
    const [deptRows]: any = await connection.query('SELECT id, code FROM departments');
    const deptMap: { [key: string]: number } = {};
    deptRows.forEach((row: any) => {
      deptMap[row.code] = row.id;
    });

    // Seed users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const cetPassword = await bcrypt.hash('cet123', 10);
    const viewerPassword = await bcrypt.hash('viewer123', 10);

    const users = [
      { username: 'admin', email: 'admin@osa.edu', password_hash: adminPassword, full_name: 'OSA Administrator', role: 'ADMIN', department_id: null },
      { username: 'cet_user', email: 'cet@osa.edu', password_hash: cetPassword, full_name: 'CET Department User', role: 'DEPARTMENT', department_id: deptMap['CET'] },
      { username: 'chatme_user', email: 'chatme@osa.edu', password_hash: cetPassword, full_name: 'CHATME Department User', role: 'DEPARTMENT', department_id: deptMap['CHATME'] },
      { username: 'viewer', email: 'viewer@osa.edu', password_hash: viewerPassword, full_name: 'Public Viewer', role: 'VIEWER', department_id: null }
    ];

    for (const user of users) {
      await connection.query(
        'INSERT IGNORE INTO users (username, email, password_hash, full_name, role, department_id) VALUES (?, ?, ?, ?, ?, ?)',
        [user.username, user.email, user.password_hash, user.full_name, user.role, user.department_id]
      );
    }
    console.log('✓ Users seeded');

    // Get user IDs
    const [userRows]: any = await connection.query('SELECT id, username FROM users');
    const userMap: { [key: string]: number } = {};
    userRows.forEach((row: any) => {
      userMap[row.username] = row.id;
    });

    // Seed partnerships
    const partnerships = [
      {
        name: 'Tech Solutions Inc.',
        contact_person: 'John Doe',
        email: 'john@techsolutions.com',
        phone: '+1234567890',
        department_id: deptMap['CET'],
        status: 'active',
        school_year: '2024-2025',
        start_date: '2024-08-01',
        end_date: '2025-07-31',
        remarks: 'Partnership for internship programs',
        created_by: userMap['cet_user']
      },
      {
        name: 'Grand Hotel Group',
        contact_person: 'Jane Smith',
        email: 'jane@grandhotel.com',
        phone: '+1234567891',
        department_id: deptMap['CHATME'],
        status: 'active',
        school_year: '2024-2025',
        start_date: '2024-06-01',
        end_date: '2025-05-31',
        remarks: 'OJT placement partner',
        created_by: userMap['chatme_user']
      },
      {
        name: 'Innovation Labs',
        contact_person: 'Bob Johnson',
        email: 'bob@innovationlabs.com',
        phone: '+1234567892',
        department_id: deptMap['CET'],
        status: 'for_renewal',
        school_year: '2023-2024',
        start_date: '2023-08-01',
        end_date: '2024-07-31',
        remarks: 'Research collaboration - needs renewal',
        created_by: userMap['cet_user']
      },
      {
        name: 'Business Ventures Corp',
        contact_person: 'Alice Brown',
        email: 'alice@businessventures.com',
        phone: '+1234567893',
        department_id: deptMap['SBME'],
        status: 'active',
        school_year: '2024-2025',
        start_date: '2024-09-01',
        end_date: '2025-08-31',
        remarks: 'Entrepreneurship mentorship program',
        created_by: userMap['admin']
      }
    ];

    for (const partnership of partnerships) {
      await connection.query(
        `INSERT INTO partnerships 
        (name, contact_person, email, phone, department_id, status, school_year, start_date, end_date, remarks, created_by) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          partnership.name,
          partnership.contact_person,
          partnership.email,
          partnership.phone,
          partnership.department_id,
          partnership.status,
          partnership.school_year,
          partnership.start_date,
          partnership.end_date,
          partnership.remarks,
          partnership.created_by
        ]
      );
    }
    console.log('✓ Partnerships seeded');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Sample Credentials:');
    console.log('Admin: username=admin, password=admin123');
    console.log('CET User: username=cet_user, password=cet123');
    console.log('CHATME User: username=chatme_user, password=cet123');
    console.log('Viewer: username=viewer, password=viewer123');

  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
};

seed();
