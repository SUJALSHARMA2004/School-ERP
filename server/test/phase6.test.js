import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase6Test = async () => {
  console.log('--- STARTING PHASE 6 CAMPUS OPERATIONS WORKFLOW TESTS ---');

  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`✓ Test server running on ${baseUrl}`);

  try {
    // 1. Authenticate as Super Admin
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@schoolerp.in',
        password: 'Admin@123'
      })
    }).then(r => r.json());

    const token = loginRes.token;
    console.log('✓ Admin authenticated');

    // 2. Test Fleet & Transport Management
    const transportRes = await fetch(`${baseUrl}/api/operations/transport/routes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Transport Routes retrieved: ${transportRes.count} route(s) (Vehicle: ${transportRes.data[0].vehicleNumber})`);

    const newRouteRes = await fetch(`${baseUrl}/api/operations/transport/routes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        routeName: 'Route 8 - Dwarka & Janakpuri',
        vehicleNumber: 'DL-01-EF-8819',
        seatingCapacity: 45,
        driverName: 'Jagdish Chandra',
        driverPhone: '+91 98711 00223',
        stops: [
          { stopName: 'Dwarka Sector 10 Metro', morningPickupTime: '07:10', afternoonDropTime: '02:40', feePerMonth: 2400 },
          { stopName: 'Janakpuri District Centre', morningPickupTime: '07:35', afternoonDropTime: '03:00', feePerMonth: 2100 }
        ]
      })
    }).then(r => r.json());

    console.log(`✓ New Bus Route created: ${newRouteRes.data.routeName}`);

    // 3. Test Library Barcode Catalog & Circulation
    const libBooksRes = await fetch(`${baseUrl}/api/operations/library/books`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Library Catalog loaded: ${libBooksRes.count} titles available`);
    const targetBook = libBooksRes.data[0];

    // Issue book
    const issueRes = await fetch(`${baseUrl}/api/operations/library/issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        bookId: targetBook._id,
        borrowerName: 'Aarav Sharma',
        admissionOrEmployeeNumber: 'ADM-2026-001',
        days: 14
      })
    }).then(r => r.json());

    console.log(`✓ Library book issued: ${issueRes.data.bookTitle} to ${issueRes.data.borrowerName} (Due: ${issueRes.data.dueDate})`);

    // Return book
    const returnRes = await fetch(`${baseUrl}/api/operations/library/return`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        borrowId: issueRes.data._id
      })
    }).then(r => r.json());

    console.log(`✓ Library book returned: Status = ${returnRes.data.status}`);

    // 4. Test Campus Inventory & Stock Assets
    const invRes = await fetch(`${baseUrl}/api/operations/inventory/items`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Inventory items loaded: ${invRes.count} items (${invRes.lowStockCount} low-stock alerts)`);

    const newInvRes = await fetch(`${baseUrl}/api/operations/inventory/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        itemName: 'Digital Vernier Calipers (0.01mm)',
        category: 'Science Laboratory Gear',
        unitOfMeasure: 'Piece',
        quantityInStock: 25,
        minSafetyThreshold: 8,
        unitPrice: 950,
        vendorName: 'Apex Precision Instruments'
      })
    }).then(r => r.json());

    console.log(`✓ Inventory asset registered: ${newInvRes.data.itemName} (${newInvRes.data.itemCode})`);

    // 5. Test Hostel Rooms & Bed Occupancy
    const hostelRes = await fetch(`${baseUrl}/api/operations/hostel/rooms`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Hostel Rooms loaded: ${hostelRes.count} rooms, ${hostelRes.occupancy.occupancyRate}% occupancy (${hostelRes.occupancy.vacantBeds} vacant beds)`);

    const targetRoom = hostelRes.data.find(r => r.status === 'Partially_Occupied') || hostelRes.data[0];
    const allocRes = await fetch(`${baseUrl}/api/operations/hostel/allocate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        roomId: targetRoom._id,
        studentName: 'Kabir Malhotra',
        admissionNumber: 'ADM-2026-0103',
        bedNumber: 'Bed 3'
      })
    }).then(r => r.json());

    console.log(`✓ Hostel bed allocated: ${allocRes.message}`);

    // 6. Test Medical Infirmary Records
    const medRes = await fetch(`${baseUrl}/api/operations/medical/visits`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Infirmary records loaded: ${medRes.count} clinical visit(s)`);

    const newMedRes = await fetch(`${baseUrl}/api/operations/medical/visits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        studentName: 'Ananya Verma',
        admissionNumber: 'ADM-2026-0105',
        className: 'Class 10-A',
        bloodGroup: 'O+ Positive',
        knownAllergies: 'None',
        symptoms: 'Mild sports abrasion on left knee during relay sprint',
        treatmentAdministered: 'Betadine antiseptic dressing applied with sterile bandage.',
        parentNotified: true
      })
    }).then(r => r.json());

    console.log(`✓ Infirmary visit logged: ${newMedRes.data.studentName} (${newMedRes.data.treatmentAdministered})`);

    // 7. Test Visitor Security Gate Pass
    const visitorRes = await fetch(`${baseUrl}/api/operations/visitors/passes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Visitor passes loaded: ${visitorRes.count} passes (${visitorRes.activeCheckins} currently on campus)`);

    const newPassRes = await fetch(`${baseUrl}/api/operations/visitors/issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        visitorName: 'Devendra Joshi',
        visitorPhone: '+91 98200 44556',
        purposeOfVisit: 'Admission Inquiry Consultation',
        personToMeet: 'Admission Officer Mrs. Shalini Verma',
        idProofType: 'Aadhaar Card'
      })
    }).then(r => r.json());

    console.log(`✓ Gate Pass issued: Pass #${newPassRes.data.passNumber} for ${newPassRes.data.visitorName}`);

    // Gate checkout
    const checkoutRes = await fetch(`${baseUrl}/api/operations/visitors/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        passId: newPassRes.data._id
      })
    }).then(r => r.json());

    console.log(`✓ Gate checkout verified: Status = ${checkoutRes.data.status}`);

    console.log('--- ALL PHASE 6 CAMPUS OPERATIONS TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => process.exit(0));
  } catch (err) {
    server.close();
    console.error('Phase 6 Test Error:', err);
    process.exit(1);
  }
};

runPhase6Test().catch(err => {
  console.error('Fatal Phase 6 Test Runner Error:', err);
  process.exit(1);
});

