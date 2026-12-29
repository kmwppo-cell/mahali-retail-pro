/**
 * Demo data only. Nothing here is stored or synced; it exists so the screens
 * can be reviewed before a real database is connected.
 */

export const DEMO_TODAY = "2026-12-28";

export type Category = { id: string; name: string; description: string };

export type Product = {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  categoryId: string;
  unit: string;
  cost: number;
  price: number;
  stock: number;
  minStock: number;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  city: string;
  balance: number;
  totalPurchases: number;
  lastPurchase: string;
};

export type Supplier = {
  id: string;
  name: string;
  contact: string;
  phone: string;
  city: string;
  supplies: string;
  balance: number;
};

export type PaymentMethod = "cash" | "card" | "credit";
export type InvoiceStatus = "paid" | "partial" | "unpaid";

export type SaleInvoice = {
  id: string;
  number: string;
  date: string;
  customerName: string;
  itemsCount: number;
  total: number;
  paid: number;
  method: PaymentMethod;
  status: InvoiceStatus;
};

export type PurchaseStatus = "received" | "pending" | "partial";

export type Purchase = {
  id: string;
  number: string;
  date: string;
  supplierName: string;
  itemsCount: number;
  total: number;
  status: PurchaseStatus;
};

export type Expense = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  method: PaymentMethod;
};

export type EmployeeStatus = "active" | "leave";

export type Employee = {
  id: string;
  name: string;
  role: string;
  phone: string;
  salary: number;
  hireDate: string;
  status: EmployeeStatus;
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "نقدي",
  card: "بطاقة مصرفية",
  credit: "آجل",
};

export const categories: Category[] = [
  { id: "c-men", name: "ملابس رجالية", description: "قمصان، سراويل وملابس تقليدية" },
  { id: "c-women", name: "ملابس نسائية", description: "عباءات، فساتين وأوشحة" },
  { id: "c-food", name: "مواد غذائية", description: "أرز، زيوت، معلبات ومؤن" },
  { id: "c-drinks", name: "مشروبات", description: "مياه، عصائر، شاي وقهوة" },
  { id: "c-electronics", name: "إلكترونيات", description: "ملحقات هواتف وأجهزة صغيرة" },
  { id: "c-home", name: "مستلزمات منزلية", description: "أدوات مطبخ ومفروشات" },
  { id: "c-clean", name: "منظفات وعناية", description: "منظفات ومنتجات العناية الشخصية" },
  { id: "c-stationery", name: "قرطاسية", description: "أدوات مدرسية ومكتبية" },
];

export const products: Product[] = [
  {
    id: "p-01",
    sku: "MN-1001",
    barcode: "6281000010011",
    name: "قميص قطني رجالي",
    categoryId: "c-men",
    unit: "قطعة",
    cost: 52,
    price: 85,
    stock: 34,
    minStock: 10,
  },
  {
    id: "p-02",
    sku: "MN-1002",
    barcode: "6281000010028",
    name: "سروال جينز رجالي",
    categoryId: "c-men",
    unit: "قطعة",
    cost: 78,
    price: 125,
    stock: 18,
    minStock: 8,
  },
  {
    id: "p-03",
    sku: "MN-1003",
    barcode: "6281000010035",
    name: "بدلة عربية (فرملة وسروال)",
    categoryId: "c-men",
    unit: "طقم",
    cost: 190,
    price: 280,
    stock: 6,
    minStock: 6,
  },
  {
    id: "p-04",
    sku: "WM-2001",
    barcode: "6281000020010",
    name: "عباءة سوداء مطرزة",
    categoryId: "c-women",
    unit: "قطعة",
    cost: 115,
    price: 180,
    stock: 22,
    minStock: 8,
  },
  {
    id: "p-05",
    sku: "WM-2002",
    barcode: "6281000020027",
    name: "وشاح حرير",
    categoryId: "c-women",
    unit: "قطعة",
    cost: 18,
    price: 35,
    stock: 3,
    minStock: 12,
  },
  {
    id: "p-06",
    sku: "WM-2003",
    barcode: "6281000020034",
    name: "فستان صيفي",
    categoryId: "c-women",
    unit: "قطعة",
    cost: 88,
    price: 140,
    stock: 15,
    minStock: 6,
  },
  {
    id: "p-07",
    sku: "FD-3001",
    barcode: "6281000030019",
    name: "أرز بسمتي 5 كجم",
    categoryId: "c-food",
    unit: "كيس",
    cost: 31,
    price: 38.5,
    stock: 120,
    minStock: 40,
  },
  {
    id: "p-08",
    sku: "FD-3002",
    barcode: "6281000030026",
    name: "زيت زيتون بكر 1 لتر",
    categoryId: "c-food",
    unit: "قنينة",
    cost: 26.5,
    price: 34,
    stock: 64,
    minStock: 20,
  },
  {
    id: "p-09",
    sku: "FD-3003",
    barcode: "6281000030033",
    name: "معجون طماطم 400 غ",
    categoryId: "c-food",
    unit: "علبة",
    cost: 2.75,
    price: 3.75,
    stock: 210,
    minStock: 60,
  },
  {
    id: "p-10",
    sku: "FD-3004",
    barcode: "6281000030040",
    name: "مكرونة 500 غ",
    categoryId: "c-food",
    unit: "كيس",
    cost: 1.9,
    price: 2.75,
    stock: 0,
    minStock: 80,
  },
  {
    id: "p-11",
    sku: "FD-3005",
    barcode: "6281000030057",
    name: "سكر أبيض 1 كجم",
    categoryId: "c-food",
    unit: "كيس",
    cost: 3.6,
    price: 4.5,
    stock: 28,
    minStock: 50,
  },
  {
    id: "p-12",
    sku: "DR-4001",
    barcode: "6281000040018",
    name: "مياه معدنية 1.5 لتر (6 قنينات)",
    categoryId: "c-drinks",
    unit: "رزمة",
    cost: 3.8,
    price: 5.5,
    stock: 96,
    minStock: 30,
  },
  {
    id: "p-13",
    sku: "DR-4002",
    barcode: "6281000040025",
    name: "شاي أخضر 250 غ",
    categoryId: "c-drinks",
    unit: "علبة",
    cost: 8.25,
    price: 11.5,
    stock: 47,
    minStock: 15,
  },
  {
    id: "p-14",
    sku: "DR-4003",
    barcode: "6281000040032",
    name: "قهوة عربية مطحونة 500 غ",
    categoryId: "c-drinks",
    unit: "كيس",
    cost: 21,
    price: 28,
    stock: 9,
    minStock: 12,
  },
  {
    id: "p-15",
    sku: "EL-5001",
    barcode: "6281000050017",
    name: "شاحن سريع 25 واط",
    categoryId: "c-electronics",
    unit: "قطعة",
    cost: 28,
    price: 45,
    stock: 40,
    minStock: 10,
  },
  {
    id: "p-16",
    sku: "EL-5002",
    barcode: "6281000050024",
    name: "سماعات لاسلكية",
    categoryId: "c-electronics",
    unit: "قطعة",
    cost: 95,
    price: 150,
    stock: 12,
    minStock: 5,
  },
  {
    id: "p-17",
    sku: "EL-5003",
    barcode: "6281000050031",
    name: "بطارية متنقلة 20000 مللي أمبير",
    categoryId: "c-electronics",
    unit: "قطعة",
    cost: 82,
    price: 120,
    stock: 4,
    minStock: 6,
  },
  {
    id: "p-18",
    sku: "EL-5004",
    barcode: "6281000050048",
    name: "كابل شحن Type-C",
    categoryId: "c-electronics",
    unit: "قطعة",
    cost: 7.5,
    price: 15,
    stock: 75,
    minStock: 20,
  },
  {
    id: "p-19",
    sku: "HM-6001",
    barcode: "6281000060016",
    name: "طقم أكواب زجاجية (6 قطع)",
    categoryId: "c-home",
    unit: "طقم",
    cost: 24,
    price: 38,
    stock: 26,
    minStock: 8,
  },
  {
    id: "p-20",
    sku: "HM-6002",
    barcode: "6281000060023",
    name: "مقلاة غير لاصقة 28 سم",
    categoryId: "c-home",
    unit: "قطعة",
    cost: 46,
    price: 72,
    stock: 14,
    minStock: 5,
  },
  {
    id: "p-21",
    sku: "HM-6003",
    barcode: "6281000060030",
    name: "بطانية شتوية مزدوجة",
    categoryId: "c-home",
    unit: "قطعة",
    cost: 135,
    price: 195,
    stock: 7,
    minStock: 8,
  },
  {
    id: "p-22",
    sku: "CL-7001",
    barcode: "6281000070015",
    name: "مسحوق غسيل 3 كجم",
    categoryId: "c-clean",
    unit: "كيس",
    cost: 19.5,
    price: 26,
    stock: 58,
    minStock: 20,
  },
  {
    id: "p-23",
    sku: "CL-7002",
    barcode: "6281000070022",
    name: "شامبو 400 مل",
    categoryId: "c-clean",
    unit: "قنينة",
    cost: 11,
    price: 16.5,
    stock: 33,
    minStock: 12,
  },
  {
    id: "p-24",
    sku: "ST-8001",
    barcode: "6281000080014",
    name: "كراسة 100 ورقة",
    categoryId: "c-stationery",
    unit: "قطعة",
    cost: 2.2,
    price: 3.5,
    stock: 180,
    minStock: 50,
  },
  {
    id: "p-25",
    sku: "ST-8002",
    barcode: "6281000080021",
    name: "علبة أقلام حبر (12 قلم)",
    categoryId: "c-stationery",
    unit: "علبة",
    cost: 5.5,
    price: 9,
    stock: 0,
    minStock: 15,
  },
];

export const customers: Customer[] = [
  {
    id: "cu-01",
    name: "عبد السلام المصراتي",
    phone: "091-234-5678",
    city: "طرابلس",
    balance: 0,
    totalPurchases: 4820.5,
    lastPurchase: "2026-12-28",
  },
  {
    id: "cu-02",
    name: "فاطمة الورفلي",
    phone: "092-611-4430",
    city: "طرابلس",
    balance: 345,
    totalPurchases: 2915,
    lastPurchase: "2026-12-27",
  },
  {
    id: "cu-03",
    name: "محمد الزوي",
    phone: "091-750-2219",
    city: "بنغازي",
    balance: 1280.75,
    totalPurchases: 9640.25,
    lastPurchase: "2026-12-26",
  },
  {
    id: "cu-04",
    name: "خديجة الترهوني",
    phone: "094-318-9902",
    city: "ترهونة",
    balance: 0,
    totalPurchases: 1175.5,
    lastPurchase: "2026-12-24",
  },
  {
    id: "cu-05",
    name: "مطعم البركة",
    phone: "021-360-4521",
    city: "طرابلس",
    balance: 2460,
    totalPurchases: 18350,
    lastPurchase: "2026-12-28",
  },
  {
    id: "cu-06",
    name: "يوسف القماطي",
    phone: "092-405-7781",
    city: "مصراتة",
    balance: 0,
    totalPurchases: 760,
    lastPurchase: "2026-12-20",
  },
  {
    id: "cu-07",
    name: "سالمة الفيتوري",
    phone: "091-882-1640",
    city: "زليتن",
    balance: 95.5,
    totalPurchases: 3310.75,
    lastPurchase: "2026-12-22",
  },
  {
    id: "cu-08",
    name: "مدرسة النور الخاصة",
    phone: "021-477-0935",
    city: "جنزور",
    balance: 870,
    totalPurchases: 6425,
    lastPurchase: "2026-12-18",
  },
  {
    id: "cu-09",
    name: "إبراهيم الغرياني",
    phone: "094-209-3356",
    city: "غريان",
    balance: 0,
    totalPurchases: 540.25,
    lastPurchase: "2026-12-11",
  },
  {
    id: "cu-10",
    name: "أسماء البوعيشي",
    phone: "092-733-6108",
    city: "الزاوية",
    balance: 150,
    totalPurchases: 1985,
    lastPurchase: "2026-12-25",
  },
];

export const suppliers: Supplier[] = [
  {
    id: "su-01",
    name: "شركة الواحة للمواد الغذائية",
    contact: "خالد الشريف",
    phone: "021-340-1122",
    city: "طرابلس",
    supplies: "مواد غذائية ومشروبات",
    balance: 6420,
  },
  {
    id: "su-02",
    name: "مؤسسة الأمل للملابس",
    contact: "نوري بن عامر",
    phone: "091-455-7003",
    city: "مصراتة",
    supplies: "ملابس رجالية ونسائية",
    balance: 0,
  },
  {
    id: "su-03",
    name: "المتحدة للإلكترونيات",
    contact: "طارق الككلي",
    phone: "092-318-6644",
    city: "طرابلس",
    supplies: "ملحقات هواتف وأجهزة",
    balance: 3875.5,
  },
  {
    id: "su-04",
    name: "دار البيت للأدوات المنزلية",
    contact: "منى السويحلي",
    phone: "051-262-9180",
    city: "مصراتة",
    supplies: "أدوات مطبخ ومفروشات",
    balance: 1240,
  },
  {
    id: "su-05",
    name: "النظافة الحديثة",
    contact: "عمر الدرسي",
    phone: "061-909-4417",
    city: "بنغازي",
    supplies: "منظفات وعناية شخصية",
    balance: 0,
  },
  {
    id: "su-06",
    name: "مكتبة المعرفة للجملة",
    contact: "هدى القذافي",
    phone: "091-670-2258",
    city: "طرابلس",
    supplies: "قرطاسية وأدوات مكتبية",
    balance: 515.25,
  },
  {
    id: "su-07",
    name: "معاصر الجبل للزيتون",
    contact: "علي النالوتي",
    phone: "094-501-3390",
    city: "غريان",
    supplies: "زيت زيتون",
    balance: 980,
  },
];

export const salesInvoices: SaleInvoice[] = [
  {
    id: "si-01",
    number: "INV-2026-1248",
    date: "2026-12-28",
    customerName: "مطعم البركة",
    itemsCount: 14,
    total: 1245.5,
    paid: 500,
    method: "credit",
    status: "partial",
  },
  {
    id: "si-02",
    number: "INV-2026-1247",
    date: "2026-12-28",
    customerName: "عبد السلام المصراتي",
    itemsCount: 3,
    total: 290,
    paid: 290,
    method: "cash",
    status: "paid",
  },
  {
    id: "si-03",
    number: "INV-2026-1246",
    date: "2026-12-28",
    customerName: "عميل نقدي",
    itemsCount: 6,
    total: 87.25,
    paid: 87.25,
    method: "cash",
    status: "paid",
  },
  {
    id: "si-04",
    number: "INV-2026-1245",
    date: "2026-12-28",
    customerName: "عميل نقدي",
    itemsCount: 2,
    total: 195,
    paid: 195,
    method: "card",
    status: "paid",
  },
  {
    id: "si-05",
    number: "INV-2026-1244",
    date: "2026-12-27",
    customerName: "فاطمة الورفلي",
    itemsCount: 4,
    total: 345,
    paid: 0,
    method: "credit",
    status: "unpaid",
  },
  {
    id: "si-06",
    number: "INV-2026-1243",
    date: "2026-12-27",
    customerName: "عميل نقدي",
    itemsCount: 9,
    total: 132.75,
    paid: 132.75,
    method: "cash",
    status: "paid",
  },
  {
    id: "si-07",
    number: "INV-2026-1242",
    date: "2026-12-26",
    customerName: "محمد الزوي",
    itemsCount: 11,
    total: 1780.75,
    paid: 500,
    method: "credit",
    status: "partial",
  },
  {
    id: "si-08",
    number: "INV-2026-1241",
    date: "2026-12-26",
    customerName: "عميل نقدي",
    itemsCount: 1,
    total: 150,
    paid: 150,
    method: "card",
    status: "paid",
  },
  {
    id: "si-09",
    number: "INV-2026-1240",
    date: "2026-12-25",
    customerName: "أسماء البوعيشي",
    itemsCount: 5,
    total: 410,
    paid: 260,
    method: "credit",
    status: "partial",
  },
  {
    id: "si-10",
    number: "INV-2026-1239",
    date: "2026-12-25",
    customerName: "عميل نقدي",
    itemsCount: 7,
    total: 96.5,
    paid: 96.5,
    method: "cash",
    status: "paid",
  },
  {
    id: "si-11",
    number: "INV-2026-1238",
    date: "2026-12-24",
    customerName: "خديجة الترهوني",
    itemsCount: 3,
    total: 253,
    paid: 253,
    method: "cash",
    status: "paid",
  },
  {
    id: "si-12",
    number: "INV-2026-1237",
    date: "2026-12-22",
    customerName: "سالمة الفيتوري",
    itemsCount: 8,
    total: 620.5,
    paid: 525,
    method: "credit",
    status: "partial",
  },
  {
    id: "si-13",
    number: "INV-2026-1236",
    date: "2026-12-18",
    customerName: "مدرسة النور الخاصة",
    itemsCount: 40,
    total: 870,
    paid: 0,
    method: "credit",
    status: "unpaid",
  },
];

export const purchases: Purchase[] = [
  {
    id: "pu-01",
    number: "PO-2026-0312",
    date: "2026-12-27",
    supplierName: "شركة الواحة للمواد الغذائية",
    itemsCount: 18,
    total: 6420,
    status: "pending",
  },
  {
    id: "pu-02",
    number: "PO-2026-0311",
    date: "2026-12-23",
    supplierName: "المتحدة للإلكترونيات",
    itemsCount: 6,
    total: 3875.5,
    status: "partial",
  },
  {
    id: "pu-03",
    number: "PO-2026-0310",
    date: "2026-12-20",
    supplierName: "مؤسسة الأمل للملابس",
    itemsCount: 9,
    total: 8940,
    status: "received",
  },
  {
    id: "pu-04",
    number: "PO-2026-0309",
    date: "2026-12-16",
    supplierName: "دار البيت للأدوات المنزلية",
    itemsCount: 7,
    total: 2760,
    status: "received",
  },
  {
    id: "pu-05",
    number: "PO-2026-0308",
    date: "2026-12-12",
    supplierName: "معاصر الجبل للزيتون",
    itemsCount: 1,
    total: 1590,
    status: "received",
  },
  {
    id: "pu-06",
    number: "PO-2026-0307",
    date: "2026-12-09",
    supplierName: "النظافة الحديثة",
    itemsCount: 5,
    total: 1835.5,
    status: "received",
  },
  {
    id: "pu-07",
    number: "PO-2026-0306",
    date: "2026-12-04",
    supplierName: "مكتبة المعرفة للجملة",
    itemsCount: 4,
    total: 1015.25,
    status: "received",
  },
  {
    id: "pu-08",
    number: "PO-2026-0305",
    date: "2026-12-01",
    supplierName: "شركة الواحة للمواد الغذائية",
    itemsCount: 22,
    total: 7310,
    status: "received",
  },
];

export const expenses: Expense[] = [
  {
    id: "ex-01",
    date: "2026-12-28",
    category: "نقل وتوصيل",
    description: "أجرة توصيل بضاعة من المخزن",
    amount: 60,
    method: "cash",
  },
  {
    id: "ex-02",
    date: "2026-12-26",
    category: "صيانة",
    description: "إصلاح ثلاجة العرض",
    amount: 220,
    method: "cash",
  },
  {
    id: "ex-03",
    date: "2026-12-25",
    category: "رواتب",
    description: "سلفة للموظف أنس",
    amount: 300,
    method: "cash",
  },
  {
    id: "ex-04",
    date: "2026-12-20",
    category: "كهرباء ومياه",
    description: "فاتورة الكهرباء لشهر ديسمبر",
    amount: 185.5,
    method: "card",
  },
  {
    id: "ex-05",
    date: "2026-12-15",
    category: "اتصالات",
    description: "اشتراك الإنترنت الشهري",
    amount: 90,
    method: "card",
  },
  {
    id: "ex-06",
    date: "2026-12-10",
    category: "مستلزمات",
    description: "أكياس وورق فواتير",
    amount: 142.75,
    method: "cash",
  },
  {
    id: "ex-07",
    date: "2026-12-05",
    category: "تسويق",
    description: "طباعة لافتة عروض الشتاء",
    amount: 350,
    method: "cash",
  },
  {
    id: "ex-08",
    date: "2026-12-01",
    category: "إيجار",
    description: "إيجار المحل لشهر ديسمبر",
    amount: 2500,
    method: "cash",
  },
  {
    id: "ex-09",
    date: "2026-12-01",
    category: "رواتب",
    description: "رواتب شهر نوفمبر",
    amount: 7450,
    method: "cash",
  },
];

export const employees: Employee[] = [
  {
    id: "em-01",
    name: "مالك بن خيال",
    role: "مدير المتجر",
    phone: "091-500-1020",
    salary: 2200,
    hireDate: "2021-03-01",
    status: "active",
  },
  {
    id: "em-02",
    name: "أنس الحاسي",
    role: "بائع (كاشير)",
    phone: "092-314-8850",
    salary: 1250,
    hireDate: "2023-06-15",
    status: "active",
  },
  {
    id: "em-03",
    name: "ريم التاجوري",
    role: "بائعة (كاشير)",
    phone: "091-907-4412",
    salary: 1250,
    hireDate: "2024-01-10",
    status: "active",
  },
  {
    id: "em-04",
    name: "سراج المنفي",
    role: "أمين مخزن",
    phone: "094-268-7735",
    salary: 1400,
    hireDate: "2022-09-01",
    status: "active",
  },
  {
    id: "em-05",
    name: "هناء العبيدي",
    role: "محاسبة",
    phone: "092-650-3391",
    salary: 1650,
    hireDate: "2022-02-20",
    status: "leave",
  },
  {
    id: "em-06",
    name: "معاذ الصيد",
    role: "عامل توصيل",
    phone: "091-733-2046",
    salary: 950,
    hireDate: "2025-04-05",
    status: "active",
  },
];

/** Sales totals for the last seven days, oldest first. */
export const dailySales = [
  { day: "الثلاثاء", date: "2026-12-22", total: 2140.5, invoices: 31 },
  { day: "الأربعاء", date: "2026-12-23", total: 1865.25, invoices: 27 },
  { day: "الخميس", date: "2026-12-24", total: 3290, invoices: 46 },
  { day: "الجمعة", date: "2026-12-25", total: 1420.75, invoices: 19 },
  { day: "السبت", date: "2026-12-26", total: 3615.5, invoices: 52 },
  { day: "الأحد", date: "2026-12-27", total: 2480.25, invoices: 35 },
  { day: "الاثنين", date: "2026-12-28", total: 2917.75, invoices: 41 },
];

/** Monthly sales and expenses for the last six months, oldest first. */
export const monthlySummary = [
  { month: "يوليو", sales: 61250, expenses: 13400 },
  { month: "أغسطس", sales: 68900, expenses: 14150 },
  { month: "سبتمبر", sales: 74300, expenses: 13980 },
  { month: "أكتوبر", sales: 66420, expenses: 14600 },
  { month: "نوفمبر", sales: 71850, expenses: 15120 },
  { month: "ديسمبر", sales: 69730, expenses: 11298.75 },
];

/** Share of December sales by category. */
export const salesByCategory = [
  { name: "مواد غذائية", total: 21650 },
  { name: "ملابس رجالية", total: 12980 },
  { name: "ملابس نسائية", total: 11240 },
  { name: "إلكترونيات", total: 9870 },
  { name: "مستلزمات منزلية", total: 6450 },
  { name: "مشروبات", total: 3920 },
  { name: "منظفات وعناية", total: 2540 },
  { name: "قرطاسية", total: 1080 },
];

export const topProducts = [
  { name: "أرز بسمتي 5 كجم", sold: 214, total: 8239 },
  { name: "قميص قطني رجالي", sold: 62, total: 5270 },
  { name: "عباءة سوداء مطرزة", sold: 27, total: 4860 },
  { name: "سماعات لاسلكية", sold: 24, total: 3600 },
  { name: "زيت زيتون بكر 1 لتر", sold: 96, total: 3264 },
];

export function categoryName(categoryId: string): string {
  return categories.find((category) => category.id === categoryId)?.name ?? "غير مصنف";
}

export type StockLevel = "out" | "low" | "ok";

export function stockLevel(product: Pick<Product, "stock" | "minStock">): StockLevel {
  if (product.stock <= 0) return "out";
  if (product.stock <= product.minStock) return "low";
  return "ok";
}
