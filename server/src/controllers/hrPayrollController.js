import PayrollRecord from '../models/PayrollRecord.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';

/**
 * List Monthly Payroll Records
 */
export const getPayrollRecords = async (req, res, next) => {
  try {
    const { month = 'October', year = 2026 } = req.query;

    const query = { schoolId: req.schoolId, month, year: Number(year) };
    const records = await PayrollRecord.find(query);

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    let totalPf = 0;

    records.forEach(r => {
      totalGross += Number(r.grossSalary || 0);
      totalDeductions += Number(r.totalDeductions || 0);
      totalNet += Number(r.netSalary || 0);
      totalPf += Number(r.pfDeduction || 0);
    });

    res.json({
      success: true,
      month,
      year: Number(year),
      count: records.length,
      summary: {
        totalGross,
        totalDeductions,
        totalNet,
        totalPf
      },
      data: records
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Batch Generate Monthly Staff Payroll with Indian Statutory Deductions (PF/ESI/TDS)
 */
export const generateMonthlyPayroll = async (req, res, next) => {
  try {
    const { month = 'October', year = 2026, workingDays = 26 } = req.body;

    const employees = await Employee.find({ schoolId: req.schoolId, employmentStatus: 'Active' });
    const users = await User.find({ schoolId: req.schoolId });
    const userMap = Object.fromEntries(users.map(u => [String(u._id), u]));

    const generated = [];

    for (const emp of employees) {
      const u = userMap[String(emp.userId)] || {};
      const fullName = `${u.firstName || 'Faculty'} ${u.lastName || ''}`.trim();

      const basic = Number(emp.salaryStructure?.basicSalary || 45000);
      const hra = Math.round(basic * 0.40); // 40% of basic
      const da = Math.round(basic * 0.20);  // 20% of basic
      const allowances = Number(emp.salaryStructure?.allowances || 3000);
      const gross = basic + hra + da + allowances;

      // Statutory deductions
      const pf = Math.round(basic * 0.12);     // 12% statutory PF
      const esi = Math.round(gross * 0.0075);  // 0.75% ESI
      const tds = 2500;                        // Tax Deducted at Source
      const totalDeductions = pf + esi + tds;
      const net = gross - totalDeductions;

      const payslipNumber = `PAY-${year}-${month.substring(0, 3).toUpperCase()}-${emp.employeeCode}`;

      let record = await PayrollRecord.findOne({
        schoolId: req.schoolId,
        employeeId: emp._id,
        month,
        year: Number(year)
      });

      const payload = {
        schoolId: req.schoolId,
        branchId: req.branchId,
        employeeId: emp._id,
        employeeName: fullName,
        employeeCode: emp.employeeCode,
        designation: emp.designation,
        department: emp.department,
        month,
        year: Number(year),
        workingDays: Number(workingDays),
        paidDays: Number(workingDays),
        basicSalary: basic,
        hra,
        da,
        allowances,
        grossSalary: gross,
        pfDeduction: pf,
        esiDeduction: esi,
        tdsDeduction: tds,
        otherDeductions: 0,
        totalDeductions,
        netSalary: net,
        paymentStatus: 'Paid',
        paymentDate: new Date().toISOString(),
        paymentMode: 'Direct Bank NEFT (SBI CMS)',
        transactionReference: `NEFT/CMS/${Date.now().toString().slice(-8)}/SBI`,
        payslipNumber
      };

      if (record) {
        record = await PayrollRecord.findByIdAndUpdate(record._id, payload, { new: true });
      } else {
        record = await PayrollRecord.create(payload);
      }

      generated.push(record);
    }

    res.status(201).json({
      success: true,
      message: `Generated monthly payroll for ${generated.length} employees with statutory deductions.`,
      count: generated.length,
      data: generated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve Printable Employee Payslip Data
 */
export const getEmployeePayslip = async (req, res, next) => {
  try {
    const { id } = req.params;

    const payroll = await PayrollRecord.findById(id);
    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll record not found.' });
    }

    const employee = await Employee.findById(payroll.employeeId);

    res.json({
      success: true,
      data: {
        payslip: payroll,
        employeeBank: employee?.bankDetails || {
          bankName: 'State Bank of India',
          accountNumber: 'XXXXXX5678',
          ifscCode: 'SBIN0001234',
          panNumber: 'ABCDE1234F'
        },
        institution: {
          name: 'Delhi Public International School',
          address: 'Sector 14, Institutional Area, New Delhi - 110001',
          tanNumber: 'DELP01293F',
          seal: 'OFFICIAL HR & ACCOUNTS SEAL'
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

