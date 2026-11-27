import TransportRoute from '../models/TransportRoute.js';
import LibraryBook from '../models/LibraryBook.js';
import LibraryBorrow from '../models/LibraryBorrow.js';
import InventoryItem from '../models/InventoryItem.js';
import HostelRoom from '../models/HostelRoom.js';
import MedicalRecord from '../models/MedicalRecord.js';
import VisitorPass from '../models/VisitorPass.js';
import Student from '../models/Student.js';

// ==========================================
// 1. TRANSPORT & FLEET
// ==========================================

export const getTransportRoutes = async (req, res, next) => {
  try {
    let routes = await TransportRoute.find({ schoolId: req.schoolId });

    // Seed default route if empty
    if (routes.length === 0) {
      const defaultRoute = await TransportRoute.create({
        schoolId: req.schoolId,
        branchId: req.branchId,
        routeName: 'Route 4 - South Extension & Malviya Nagar',
        vehicleNumber: 'DL-01-AB-4920',
        vehicleModel: 'Tata Starbus 42-Seater',
        seatingCapacity: 42,
        driverName: 'Ram Singh Yadav',
        driverPhone: '+91 98111 23456',
        conductorName: 'Suraj Pal',
        conductorPhone: '+91 98111 23457',
        gpsStatus: 'Live (Active Tracking)',
        speedLimitKmph: 45,
        stops: [
          { stopName: 'Hauz Khas Metro Gate 2', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 2200 },
          { stopName: 'Malviya Nagar Market', morningPickupTime: '07:30', afternoonDropTime: '02:45', feePerMonth: 2000 },
          { stopName: 'Saket City Hospital', morningPickupTime: '07:45', afternoonDropTime: '03:00', feePerMonth: 1800 },
          { stopName: 'Pushp Vihar Sector 4', morningPickupTime: '08:00', afternoonDropTime: '03:15', feePerMonth: 1500 }
        ],
        allocatedStudentsCount: 28,
        status: 'active'
      });
      routes = [defaultRoute];
    }

    res.json({ success: true, count: routes.length, data: routes });
  } catch (error) {
    next(error);
  }
};

export const createTransportRoute = async (req, res, next) => {
  try {
    const { routeName, vehicleNumber, seatingCapacity = 40, driverName, driverPhone, stops = [] } = req.body;

    const route = await TransportRoute.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      routeName,
      vehicleNumber,
      seatingCapacity: Number(seatingCapacity),
      driverName,
      driverPhone,
      stops,
      allocatedStudentsCount: 0,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: `Bus Route '${routeName}' (${vehicleNumber}) registered.`,
      data: route
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. LIBRARY CIRCULATION
// ==========================================

export const getLibraryBooks = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const query = { schoolId: req.schoolId };

    if (category && category !== 'All') {
      query.category = category;
    }

    let books = await LibraryBook.find(query);

    // Seed defaults if empty
    if (books.length === 0) {
      const defaultBooks = [
        { title: 'Concepts of Physics (Vol 1 & 2)', author: 'Dr. H.C. Verma', isbn: '978-8177091878', category: 'Science & Physics', shelfRackNumber: 'Rack B-14', totalCopies: 15, availableCopies: 12, barcode: 'LIB-PHY-01042' },
        { title: 'Mathematics for Class 10 (MP Board / NCERT)', author: 'R.D. Sharma', isbn: '978-9391065421', category: 'Mathematics', shelfRackNumber: 'Rack A-08', totalCopies: 20, availableCopies: 18, barcode: 'LIB-MTH-02019' },
        { title: 'NCERT Exemplar Problems in Chemistry', author: 'NCERT Editorial Board', isbn: '978-8174509812', category: 'Chemistry', shelfRackNumber: 'Rack B-19', totalCopies: 12, availableCopies: 10, barcode: 'LIB-CHM-03011' },
        { title: 'India: The Ancient Past', author: 'R.S. Sharma', isbn: '978-0195687859', category: 'History & Social Science', shelfRackNumber: 'Rack C-02', totalCopies: 10, availableCopies: 8, barcode: 'LIB-HIS-04022' },
        { title: 'The Oxford Guide to English Grammar', author: 'John Eastwood', isbn: '978-0194313512', category: 'English Literature', shelfRackNumber: 'Rack D-05', totalCopies: 14, availableCopies: 11, barcode: 'LIB-ENG-05018' }
      ];

      for (const b of defaultBooks) {
        await LibraryBook.create({ ...b, schoolId: req.schoolId, branchId: req.branchId, status: 'available' });
      }
      books = await LibraryBook.find(query);
    }

    if (search) {
      const q = search.toLowerCase();
      books = books.filter(b =>
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.isbn?.includes(q) ||
        b.barcode?.toLowerCase().includes(q)
      );
    }

    // Get active borrows
    const borrows = await LibraryBorrow.find({ schoolId: req.schoolId, status: 'Issued' });

    res.json({
      success: true,
      count: books.length,
      activeBorrowsCount: borrows.length,
      data: books,
      activeBorrows: borrows
    });
  } catch (error) {
    next(error);
  }
};

export const issueLibraryBook = async (req, res, next) => {
  try {
    const { bookId, borrowerName, admissionOrEmployeeNumber, days = 14 } = req.body;

    const book = await LibraryBook.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    if (Number(book.availableCopies) <= 0) {
      return res.status(400).json({ success: false, message: 'No copies currently available in library.' });
    }

    const issueDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date(Date.now() + 86400000 * Number(days)).toISOString().split('T')[0];

    const borrow = await LibraryBorrow.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      bookId: book._id,
      bookTitle: book.title,
      barcode: book.barcode,
      borrowerType: 'Student',
      borrowerName,
      admissionOrEmployeeNumber,
      issueDate,
      dueDate,
      status: 'Issued'
    });

    // Reduce available copies
    await LibraryBook.findByIdAndUpdate(book._id, {
      availableCopies: Number(book.availableCopies) - 1
    });

    res.status(201).json({
      success: true,
      message: `'${book.title}' issued to ${borrowerName}. Due on ${dueDate}.`,
      data: borrow
    });
  } catch (error) {
    next(error);
  }
};

export const returnLibraryBook = async (req, res, next) => {
  try {
    const { borrowId } = req.body;

    const borrow = await LibraryBorrow.findById(borrowId);
    if (!borrow) {
      return res.status(404).json({ success: false, message: 'Borrow record not found.' });
    }

    const today = new Date();
    const dueDate = new Date(borrow.dueDate);
    let fineAmount = 0;

    if (today > dueDate) {
      const overdueDays = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
      fineAmount = overdueDays * 10; // ₹10 per day overdue fine
    }

    const updated = await LibraryBorrow.findByIdAndUpdate(
      borrowId,
      {
        returnDate: today.toISOString().split('T')[0],
        fineAmount,
        finePaid: fineAmount > 0,
        status: 'Returned'
      },
      { new: true }
    );

    // Increase available copies
    await LibraryBook.findByIdAndUpdate(borrow.bookId, {
      $inc: { availableCopies: 1 }
    });

    res.json({
      success: true,
      message: `Book '${borrow.bookTitle}' returned.${fineAmount > 0 ? ` Overdue Fine: ₹${fineAmount} collected.` : ''}`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. INVENTORY & CAMPUS ASSETS
// ==========================================

export const getInventoryItems = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const query = { schoolId: req.schoolId };

    if (category && category !== 'All') {
      query.category = category;
    }

    let items = await InventoryItem.find(query);

    if (items.length === 0) {
      const defaultItems = [
        { itemCode: 'INV-LAB-CHM-01', itemName: 'Borosilicate Glass Beakers (250ml)', category: 'Science Laboratory Gear', unitOfMeasure: 'Box of 12', quantityInStock: 48, minSafetyThreshold: 15, unitPrice: 1200, vendorName: 'Borosil Scientific Supplies Ltd.' },
        { itemCode: 'INV-STA-PRN-02', itemName: 'A4 Copier Printing Paper (75 GSM)', category: 'Stationery & Books', unitOfMeasure: 'Ream (500 Sheets)', quantityInStock: 120, minSafetyThreshold: 30, unitPrice: 280, vendorName: 'JK Paper Mills Ltd.' },
        { itemCode: 'INV-SPT-FTB-03', itemName: 'Cosco FIFA Approved Footballs (Size 5)', category: 'Sports & Athletics', unitOfMeasure: 'Piece', quantityInStock: 24, minSafetyThreshold: 8, unitPrice: 850, vendorName: 'Cosco Sports India' },
        { itemCode: 'INV-IT-PRJ-04', itemName: 'Interactive Smart Board Touch Stylus Pens', category: 'IT & Electronics', unitOfMeasure: 'Pack of 5', quantityInStock: 8, minSafetyThreshold: 10, unitPrice: 1500, vendorName: 'EduTech Interactive Systems' },
        { itemCode: 'INV-MED-FAK-05', itemName: 'First Aid Antiseptic & Bandage Refill Kits', category: 'Facilities Maintenance', unitOfMeasure: 'Kit', quantityInStock: 18, minSafetyThreshold: 5, unitPrice: 650, vendorName: 'Apollo Pharmacy Healthcare' }
      ];

      for (const it of defaultItems) {
        await InventoryItem.create({ ...it, schoolId: req.schoolId, branchId: req.branchId, status: it.quantityInStock <= it.minSafetyThreshold ? 'Low_Stock' : 'In_Stock' });
      }
      items = await InventoryItem.find(query);
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i =>
        i.itemName?.toLowerCase().includes(q) ||
        i.itemCode?.toLowerCase().includes(q) ||
        i.vendorName?.toLowerCase().includes(q)
      );
    }

    let lowStockCount = 0;
    items.forEach(i => {
      if (Number(i.quantityInStock) <= Number(i.minSafetyThreshold)) {
        lowStockCount++;
      }
    });

    res.json({
      success: true,
      count: items.length,
      lowStockCount,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

export const addInventoryItem = async (req, res, next) => {
  try {
    const { itemName, category, unitOfMeasure, quantityInStock, minSafetyThreshold = 10, unitPrice, vendorName } = req.body;

    const count = await InventoryItem.countDocuments({ schoolId: req.schoolId });
    const itemCode = `INV-${category?.substring(0, 3).toUpperCase()}-${String(count + 101).padStart(3, '0')}`;

    const qty = Number(quantityInStock || 0);
    const threshold = Number(minSafetyThreshold || 10);

    const item = await InventoryItem.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      itemCode,
      itemName,
      category,
      unitOfMeasure: unitOfMeasure || 'Unit',
      quantityInStock: qty,
      minSafetyThreshold: threshold,
      unitPrice: Number(unitPrice || 0),
      vendorName: vendorName || 'General School Supplier',
      status: qty <= threshold ? 'Low_Stock' : 'In_Stock'
    });

    res.status(201).json({
      success: true,
      message: `Item '${itemName}' (${itemCode}) added to campus inventory.`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. HOSTEL ROOMS & MESS
// ==========================================

export const getHostelRooms = async (req, res, next) => {
  try {
    let rooms = await HostelRoom.find({ schoolId: req.schoolId });

    if (rooms.length === 0) {
      const defaultRooms = [
        { blockName: 'Tagore Block (Senior Boys)', roomNumber: 'B-201', roomType: 'Double Sharing', totalBeds: 2, occupiedBeds: 2, feePerTerm: 45000, status: 'Fully_Occupied' },
        { blockName: 'Tagore Block (Senior Boys)', roomNumber: 'B-202', roomType: 'Triple Sharing', totalBeds: 3, occupiedBeds: 2, feePerTerm: 40000, status: 'Partially_Occupied' },
        { blockName: 'Tagore Block (Senior Boys)', roomNumber: 'B-203', roomType: 'Triple Sharing', totalBeds: 3, occupiedBeds: 1, feePerTerm: 40000, status: 'Partially_Occupied' },
        { blockName: 'Sarojini Block (Girls Hostel)', roomNumber: 'G-101', roomType: 'Double Sharing', totalBeds: 2, occupiedBeds: 2, feePerTerm: 45000, status: 'Fully_Occupied' },
        { blockName: 'Sarojini Block (Girls Hostel)', roomNumber: 'G-102', roomType: 'Double Sharing', totalBeds: 2, occupiedBeds: 1, feePerTerm: 45000, status: 'Partially_Occupied' }
      ];

      for (const r of defaultRooms) {
        await HostelRoom.create({ ...r, schoolId: req.schoolId, branchId: req.branchId });
      }
      rooms = await HostelRoom.find({ schoolId: req.schoolId });
    }

    let totalBeds = 0;
    let occupiedBeds = 0;
    rooms.forEach(r => {
      totalBeds += Number(r.totalBeds || 0);
      occupiedBeds += Number(r.occupiedBeds || 0);
    });

    res.json({
      success: true,
      count: rooms.length,
      occupancy: {
        totalBeds,
        occupiedBeds,
        vacantBeds: totalBeds - occupiedBeds,
        occupancyRate: Math.round((occupiedBeds / (totalBeds || 1)) * 100)
      },
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

export const allocateHostelBed = async (req, res, next) => {
  try {
    const { roomId, studentName, admissionNumber, bedNumber = 'Bed 3' } = req.body;

    const room = await HostelRoom.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Hostel room not found.' });
    }

    if (Number(room.occupiedBeds) >= Number(room.totalBeds)) {
      return res.status(400).json({ success: false, message: 'Room is already fully occupied.' });
    }

    const residents = room.residents || [];
    residents.push({
      studentName,
      admissionNumber,
      bedNumber,
      checkInDate: new Date().toISOString().split('T')[0]
    });

    const newOccupied = residents.length;
    const updated = await HostelRoom.findByIdAndUpdate(
      roomId,
      {
        residents,
        occupiedBeds: newOccupied,
        status: newOccupied >= room.totalBeds ? 'Fully_Occupied' : 'Partially_Occupied'
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `${studentName} allocated to ${room.blockName} (${room.roomNumber}) on ${bedNumber}.`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. MEDICAL & INFIRMARY
// ==========================================

export const getMedicalVisits = async (req, res, next) => {
  try {
    let visits = await MedicalRecord.find({ schoolId: req.schoolId });

    if (visits.length === 0) {
      const defaultVisit = await MedicalRecord.create({
        schoolId: req.schoolId,
        branchId: req.branchId,
        studentName: 'Aarav Sharma',
        admissionNumber: 'ADM-2026-001',
        className: 'Class 10',
        sectionName: 'A',
        bloodGroup: 'B+ Positive',
        knownAllergies: 'Peanuts, Dust Mites',
        chronicConditions: 'Mild Exercise-Induced Asthma',
        symptoms: 'Sudden headache and mild dizziness after sports period',
        treatmentAdministered: 'Paracetamol 500mg given with oral rehydration solution (ORS). Rested in infirmary for 45 mins.',
        nurseName: 'Sister Annam Thomas (RN)',
        status: 'Resolved'
      });
      visits = [defaultVisit];
    }

    res.json({ success: true, count: visits.length, data: visits });
  } catch (error) {
    next(error);
  }
};

export const recordInfirmaryVisit = async (req, res, next) => {
  try {
    const {
      studentName,
      admissionNumber,
      className,
      bloodGroup = 'B+ Positive',
      knownAllergies = 'None',
      symptoms,
      treatmentAdministered,
      parentNotified = true
    } = req.body;

    const visit = await MedicalRecord.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      studentName,
      admissionNumber,
      className,
      bloodGroup,
      knownAllergies,
      visitDate: new Date().toISOString(),
      symptoms,
      treatmentAdministered,
      nurseName: `${req.user.firstName} ${req.user.lastName} (Staff RN)`,
      parentNotified: Boolean(parentNotified),
      status: 'Resolved'
    });

    res.status(201).json({
      success: true,
      message: `Infirmary visit recorded for ${studentName} (${className}).`,
      data: visit
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. VISITOR GATE PASS
// ==========================================

export const getVisitorPasses = async (req, res, next) => {
  try {
    let passes = await VisitorPass.find({ schoolId: req.schoolId });

    if (passes.length === 0) {
      const defaultPass = await VisitorPass.create({
        schoolId: req.schoolId,
        branchId: req.branchId,
        passNumber: 'GP-2026-1049',
        visitorName: 'Manoj Bajpayee',
        visitorPhone: '+91 98450 12345',
        purposeOfVisit: 'Parent Teacher Consultation',
        personToMeet: 'Principal Dr. Manisha Mathur',
        departmentToVisit: 'Administration Wing',
        gateNumber: 'Main Gate 1',
        securityOfficerName: 'Havildar Ranveer Singh',
        status: 'Checked_In'
      });
      passes = [defaultPass];
    }

    let activeCheckins = 0;
    passes.forEach(p => {
      if (p.status === 'Checked_In') activeCheckins++;
    });

    res.json({
      success: true,
      count: passes.length,
      activeCheckins,
      data: passes
    });
  } catch (error) {
    next(error);
  }
};

export const issueVisitorPass = async (req, res, next) => {
  try {
    const { visitorName, visitorPhone, purposeOfVisit, personToMeet, idProofType, studentToPickup } = req.body;

    const count = await VisitorPass.countDocuments({ schoolId: req.schoolId });
    const passNumber = `GP-2026-${String(count + 1050).padStart(4, '0')}`;

    const pass = await VisitorPass.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      passNumber,
      visitorName,
      visitorPhone,
      purposeOfVisit: purposeOfVisit || 'Parent Teacher Consultation',
      personToMeet: personToMeet || 'School Principal',
      idProofType: idProofType || 'Aadhaar Card',
      studentToPickup: studentToPickup || null,
      checkInTime: new Date().toISOString(),
      gateNumber: 'Main Gate 1',
      securityOfficerName: `${req.user.firstName} ${req.user.lastName}`,
      status: 'Checked_In'
    });

    res.status(201).json({
      success: true,
      message: `Gate Pass #${passNumber} issued for ${visitorName}.`,
      data: pass
    });
  } catch (error) {
    next(error);
  }
};

export const checkoutVisitor = async (req, res, next) => {
  try {
    const { passId } = req.body;

    const pass = await VisitorPass.findById(passId);
    if (!pass) {
      return res.status(404).json({ success: false, message: 'Visitor pass not found.' });
    }

    const updated = await VisitorPass.findByIdAndUpdate(
      passId,
      {
        checkOutTime: new Date().toISOString(),
        status: 'Checked_Out'
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Visitor ${pass.visitorName} checked out at gate. Pass closed.`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

