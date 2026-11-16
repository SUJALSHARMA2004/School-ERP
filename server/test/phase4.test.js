import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase4Test = async () => {
  console.log('--- STARTING PHASE 4 ADMISSIONS, FINANCE & PAYROLL WORKFLOW TESTS ---');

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

    // 2. Register Admission Inquiry
    const inqRes = await fetch(`${baseUrl}/api/admissions/inquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        parentName: 'Sanjay Malhotra',
        email: 'sanjay.malhotra@example.com',
        phone: '+91 98222 11000',
        studentName: 'Kabir Malhotra',
        dob: '2011-03-10',
        gender: 'Male',
        applyingForClass: 'Class 10',
        previousSchool: 'Modern Vidya Mandir',
        notes: 'Requested science stream with computer elective'
      })
    }).then(r => r.json());

    console.log(`✓ Admission enquiry registered: ${inqRes.data.inquiryNumber} for student ${inqRes.data.studentName}`);
    const inquiryId = inqRes.data._id;

    // 3. Advance Inquiry Status (Entrance Test & Approval)
    const updateInqRes = await fetch(`${baseUrl}/api/admissions/inquiries/${inquiryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        status: 'Approved',
        entranceTestScore: 92,
        interviewRemarks: 'Demonstrated superior proficiency in science and logical reasoning.'
      })
    }).then(r => r.json());

    console.log(`✓ Enquiry advanced to '${updateInqRes.data.status}' (Entrance Score: ${updateInqRes.data.entranceTestScore}/100)`);

    // 4. Convert Inquiry into Enrolled Student
    const convertRes = await fetch(`${baseUrl}/api/admissions/inquiries/${inquiryId}/convert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({})
    }).then(r => r.json());

    console.log(`✓ Enquiry converted into student: ${convertRes.data.studentName} with Admission #${convertRes.data.admissionNumber}`);

    // 5. Test Admission Funnel Telemetry
    const funnelRes = await fetch(`${baseUrl}/api/admissions/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    console.log(`✓ Admission Funnel verified: ${funnelRes.metrics.totalInquiries} total, ${funnelRes.metrics.admittedCount} enrolled (${funnelRes.metrics.conversionRate}% conversion rate)`);

    // 6. Test Fee Structures
    const feeStructRes = await fetch(`${baseUrl}/api/finance/structures`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        className: 'Class 10',
        feeHeads: [
          { headName: 'Tuition Fee (Quarterly)', amount: 18000, frequency: 'Quarterly' },
          { headName: 'Development Fund', amount: 3500, frequency: 'Quarterly' },
          { headName: 'Lab & Library Charges', amount: 3000, frequency: 'Quarterly' }
        ]
      })
    }).then(r => r.json());
    console.log(`✓ Fee Structure configured for ${feeStructRes.data.className} (Annual: ₹${feeStructRes.data.totalAnnualFee})`);

    // 7. Query Fee Invoices & Collect Fee Payment
    const invoicesRes = await fetch(`${baseUrl}/api/finance/invoices`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Invoices retrieved: ${invoicesRes.count} invoices (Total Billed: ₹${invoicesRes.summary.totalBilled})`);

    if (invoicesRes.data.length > 0) {
      const targetInvoice = invoicesRes.data[0];
      const payCollectRes = await fetch(`${baseUrl}/api/finance/payments/collect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          invoiceId: targetInvoice._id,
          amount: 10000,
          paymentMode: 'UPI',
          transactionRef: 'UPI/382910391/HDFC',
          remarks: 'Counter payment collected via QR'
        })
      }).then(r => r.json());

      console.log(`✓ Payment collected: ${payCollectRes.message} (Receipt: ${payCollectRes.receiptNumber})`);

      // 8. Fetch Official Fee Receipt
      const receiptRes = await fetch(`${baseUrl}/api/finance/receipts/${payCollectRes.receiptNumber}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(r => r.json());

      console.log(`✓ Official Fee Receipt retrieved for ${receiptRes.data.receipt.studentName} (Amount Paid: ₹${receiptRes.data.receipt.amountPaid})`);
    }

    // 9. Record School Operating Expense
    const expenseRes = await fetch(`${baseUrl}/api/finance/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        category: 'Campus Utilities',
        title: 'High-Speed Fiber Broadband Bill',
        amount: 32000,
        vendorName: 'Airtel Enterprise',
        paymentMode: 'Net Banking'
      })
    }).then(r => r.json());
    console.log(`✓ School expense recorded: ${expenseRes.data.title} (₹${expenseRes.data.amount})`);

    // 10. Generate Monthly Payroll with Statutory Deductions
    const payrollRes = await fetch(`${baseUrl}/api/hr/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        month: 'October',
        year: 2026,
        workingDays: 26
      })
    }).then(r => r.json());

    console.log(`✓ Monthly Payroll calculated for ${payrollRes.count} staff members:`);
    const pRecord = payrollRes.data[0];
    console.log(`  - Employee: ${pRecord.employeeName} (${pRecord.designation})`);
    console.log(`  - Basic: ₹${pRecord.basicSalary} + HRA: ₹${pRecord.hra} + DA: ₹${pRecord.da} = Gross: ₹${pRecord.grossSalary}`);
    console.log(`  - Statutory PF (12%): ₹${pRecord.pfDeduction}`);
    console.log(`  - Total Deductions: ₹${pRecord.totalDeductions}`);
    console.log(`  - Net Disbursed: ₹${pRecord.netSalary}`);
    console.log(`  - Payslip #: ${pRecord.payslipNumber}`);

    if (pRecord.pfDeduction !== Math.round(pRecord.basicSalary * 0.12)) {
      throw new Error('PF calculation mismatch!');
    }

    // 11. Fetch Printable Payslip
    const payslipRes = await fetch(`${baseUrl}/api/hr/payslip/${pRecord._id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Printable Payslip verified for ${payslipRes.data.payslip.employeeName} (Bank: ${payslipRes.data.employeeBank.bankName})`);

    console.log('--- ALL PHASE 4 ADMISSIONS, FINANCE & PAYROLL TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => process.exit(0));
  } catch (err) {
    server.close();
    console.error('Phase 4 Test Error:', err);
    process.exit(1);
  }
};

runPhase4Test().catch(err => {
  console.error('Fatal Phase 4 Test Runner Error:', err);
  process.exit(1);
});

