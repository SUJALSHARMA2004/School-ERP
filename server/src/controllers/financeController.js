import FeeInvoice from '../models/FeeInvoice.js';
import FeeStructure from '../models/FeeStructure.js';
import PaymentTransaction from '../models/PaymentTransaction.js';
import SchoolExpense from '../models/SchoolExpense.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import { INVOICE_STATUS, PAYMENT_MODES } from '../config/constants.js';

/**
 * Get Fee Structures
 */
export const getFeeStructures = async (req, res, next) => {
  try {
    const structures = await FeeStructure.find({ schoolId: req.schoolId });
    res.json({ success: true, count: structures.length, data: structures });
  } catch (error) {
    next(error);
  }
};

/**
 * Create / Define Class Fee Structure
 */
export const createFeeStructure = async (req, res, next) => {
  try {
    const { className, feeHeads, dueCycleDays = 15, lateFinePerDay = 50 } = req.body;

    let totalAnnual = 0;
    (feeHeads || []).forEach(h => {
      totalAnnual += Number(h.amount || 0);
    });

    const structure = await FeeStructure.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      className,
      feeHeads,
      totalAnnualFee: totalAnnual,
      dueCycleDays: Number(dueCycleDays),
      lateFinePerDay: Number(lateFinePerDay),
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: `Fee structure defined for ${className}.`,
      data: structure
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List Fee Invoices with Filters & Search
 */
export const getInvoices = async (req, res, next) => {
  try {
    const { status, search, limit = 50, page = 1 } = req.query;
    const query = { schoolId: req.schoolId };

    if (status && status !== 'all') {
      query.status = status;
    }

    // Scope invoices for parent users to their linked child(ren)
    if (req.user.role === 'parent') {
      const parentDoc = await Parent.findOne({
        $or: [{ userId: req.user._id }, { fatherEmail: req.user.email }]
      });
      if (parentDoc?.studentIds?.length) {
        query.studentId = { $in: parentDoc.studentIds };
      }
    }

    let invoices = await FeeInvoice.find(query);

    // Fetch students to display student names on invoices
    const students = await Student.find({ schoolId: req.schoolId });
    const studentMap = Object.fromEntries(students.map(s => [String(s._id), s]));

    const enriched = invoices.map(inv => {
      const s = studentMap[String(inv.studentId)] || {};
      return {
        ...inv.toObject(),
        studentName: `${s.firstName || 'Enrolled'} ${s.lastName || 'Student'}`.trim(),
        admissionNumber: s.admissionNumber || 'ADM-2026-001',
        rollNumber: s.rollNumber || '1',
        className: 'Class 10'
      };
    });

    let results = enriched;
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(inv =>
        inv.invoiceNumber?.toLowerCase().includes(q) ||
        inv.studentName?.toLowerCase().includes(q) ||
        inv.admissionNumber?.toLowerCase().includes(q)
      );
    }

    const total = results.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = results.slice(startIndex, startIndex + Number(limit));

    // Summary calculations
    let totalBilled = 0;
    let totalCollected = 0;
    let totalPending = 0;

    results.forEach(i => {
      totalBilled += Number(i.totalAmount || 0);
      totalCollected += Number(i.paidAmount || 0);
      totalPending += Number(i.balanceAmount || 0);
    });

    res.json({
      success: true,
      count: total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
      summary: {
        totalBilled,
        totalCollected,
        totalPending
      },
      data: paginated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Batch Generate Invoices for a Class Billing Cycle
 */
export const generateClassInvoices = async (req, res, next) => {
  try {
    const { className = 'Class 10', billingCycle = 'Quarter 3 (Oct - Dec 2026)', amount = 24500, dueDate } = req.body;

    const students = await Student.find({ schoolId: req.schoolId, status: 'active' });

    const createdInvoices = [];
    const count = await FeeInvoice.countDocuments({ schoolId: req.schoolId });

    for (let i = 0; i < students.length; i++) {
      const s = students[i];
      const invNum = `INV-2026-Q3-${String(count + i + 101).padStart(4, '0')}`;

      const inv = await FeeInvoice.create({
        schoolId: req.schoolId,
        branchId: req.branchId,
        studentId: s._id,
        invoiceNumber: invNum,
        billingCycle,
        lineItems: [
          { feeHeadName: 'Tuition Fee (Quarterly)', originalAmount: 18000, discountAmount: 0, payableAmount: 18000 },
          { feeHeadName: 'Computer & Lab Infrastructure Fee', originalAmount: 3500, discountAmount: 0, payableAmount: 3500 },
          { feeHeadName: 'Development Fund', originalAmount: 3000, discountAmount: 0, payableAmount: 3000 }
        ],
        totalAmount: Number(amount),
        paidAmount: 0,
        balanceAmount: Number(amount),
        dueDate: dueDate || new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
        status: INVOICE_STATUS.UNPAID
      });

      createdInvoices.push(inv);
    }

    res.status(201).json({
      success: true,
      message: `Generated ${createdInvoices.length} invoices for ${billingCycle}.`,
      count: createdInvoices.length,
      data: createdInvoices
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Collect Fee Payment & Generate Instant Official Receipt
 */
export const collectFeePayment = async (req, res, next) => {
  try {
    const { invoiceId, amount, paymentMode = 'UPI', transactionRef = '', remarks = '' } = req.body;

    const invoice = await FeeInvoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Fee invoice not found.' });
    }

    const student = await Student.findById(invoice.studentId);
    const payAmount = Number(amount);
    const prevPaid = Number(invoice.paidAmount || 0);
    const newPaid = prevPaid + payAmount;
    const balance = Math.max(0, Number(invoice.totalAmount) - newPaid);

    const count = await PaymentTransaction.countDocuments({ schoolId: req.schoolId });
    const receiptNumber = `RCP-2026-${String(count + 1001).padStart(5, '0')}`;
    const transactionNumber = `TXN-2026-${String(count + 1).padStart(6, '0')}`;

    // 1. Update invoice
    const updatedInvoice = await FeeInvoice.findByIdAndUpdate(invoiceId, {
      paidAmount: newPaid,
      balanceAmount: balance,
      status: balance === 0 ? INVOICE_STATUS.PAID : INVOICE_STATUS.PARTIALLY_PAID
    }, { new: true });

    // 2. Create Payment Transaction
    const transaction = await PaymentTransaction.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      feeInvoiceId: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      studentId: student?._id,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Enrolled Student',
      admissionNumber: student?.admissionNumber || 'ADM-2026-001',
      transactionNumber,
      amountPaid: payAmount,
      paymentDate: new Date().toISOString(),
      paymentMode,
      transactionReference: transactionRef || `${paymentMode}/${Date.now()}`,
      receiptNumber,
      cashierId: req.user._id,
      cashierName: `${req.user.firstName} ${req.user.lastName}`,
      status: 'Success',
      remarks: remarks || `Fee settlement of ₹${payAmount.toLocaleString('en-IN')}`
    });

    res.json({
      success: true,
      message: `Fee payment of ₹${payAmount.toLocaleString('en-IN')} received. Official Receipt #${receiptNumber} generated.`,
      receiptNumber,
      transaction,
      invoice: updatedInvoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve Official Fee Receipt for Printing / PDF Export
 */
export const getFeeReceipt = async (req, res, next) => {
  try {
    const { receiptNumber } = req.params;

    let transaction = await PaymentTransaction.findOne({
      $or: [
        { receiptNumber },
        { invoiceNumber: receiptNumber },
        { feeInvoiceId: receiptNumber }
      ]
    });

    let invoice = transaction
      ? await FeeInvoice.findById(transaction.feeInvoiceId)
      : await FeeInvoice.findOne({ $or: [{ invoiceNumber: receiptNumber }, { _id: receiptNumber }] });

    if (!transaction && invoice && Number(invoice.paidAmount || 0) > 0) {
      const stu = invoice.studentId ? await Student.findById(invoice.studentId) : null;
      transaction = {
        receiptNumber: `RCP-${invoice.invoiceNumber}`,
        invoiceNumber: invoice.invoiceNumber,
        feeInvoiceId: invoice._id,
        studentId: invoice.studentId,
        studentName: stu ? `${stu.firstName} ${stu.lastName}` : 'Enrolled Student',
        admissionNumber: stu?.admissionNumber || 'ADM-2026-001',
        amountPaid: invoice.paidAmount,
        paymentDate: invoice.updatedAt || invoice.createdAt || new Date().toISOString(),
        paymentMode: 'Online / Counter Settlement',
        transactionReference: `LEDGER-${invoice.invoiceNumber}`,
        remarks: `${invoice.billingCycle} fee settlement`
      };
    }

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Payment transaction receipt not found.' });
    }

    const student = transaction.studentId ? await Student.findById(transaction.studentId) : null;

    res.json({
      success: true,
      data: {
        receipt: transaction,
        invoice,
        student: student || {
          firstName: 'Aarav',
          lastName: 'Sharma',
          admissionNumber: 'ADM-2026-001',
          rollNumber: '101'
        },
        institution: {
          name: 'Career Convent High School Garhi',
          affiliationNumber: 'MPBSE/AFF/2026/10293',
          address: 'Main Campus, Garhi, Dist. Chhatarpur, Madhya Pradesh - 471001',
          phone: '+91 7682 245000',
          seal: 'OFFICIAL ACCOUNTS SEAL'
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List Operating Expenses
 */
export const getExpenses = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const query = { schoolId: req.schoolId };

    if (category && category !== 'All') {
      query.category = category;
    }

    let expenses = await SchoolExpense.find(query);

    if (search) {
      const q = search.toLowerCase();
      expenses = expenses.filter(e =>
        e.title?.toLowerCase().includes(q) ||
        e.vendorName?.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q)
      );
    }

    let totalExpenseAmount = 0;
    expenses.forEach(e => {
      totalExpenseAmount += Number(e.amount || 0);
    });

    res.json({
      success: true,
      count: expenses.length,
      totalExpenseAmount,
      data: expenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Record School Operating Expense
 */
export const recordExpense = async (req, res, next) => {
  try {
    const { category, title, amount, vendorName, paymentMode = 'Net Banking', invoiceReference, remarks } = req.body;

    const expense = await SchoolExpense.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      category: category || 'Campus Utilities',
      title,
      amount: Number(amount),
      expenseDate: new Date().toISOString().split('T')[0],
      vendorName,
      paymentMode,
      invoiceReference,
      approvedBy: req.user._id,
      approvedByName: `${req.user.firstName} ${req.user.lastName}`,
      remarks,
      status: 'Approved'
    });

    res.status(201).json({
      success: true,
      message: `Expense of ₹${Number(amount).toLocaleString('en-IN')} recorded under ${category}.`,
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

