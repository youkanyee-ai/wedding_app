# 🏪 POS App (~300 Products) — Technical Specification & Workflow
**Project:** Mini POS & Inventory Management System (ប្រព័ន្ធគ្រប់គ្រងការលក់ និងស្តុកទំនិញ ~៣០០ មុខ)  
**Owner:** MOROKOT (PEUNG VIREAK)  
**Architect:** Pheara  
**Stack:** HTML5 + Tailwind CSS + Vanilla JS (GitHub Pages) + Google Apps Script (`Code.gs`) + Google Sheets  

---

## 1. គោលបំណង និងស្ថាបត្យកម្មប្រព័ន្ធ (System Architecture)

ប្រព័ន្ធនេះត្រូវបានរចនាឡើងតាមស្តង់ដារដូច `wedding_app` ដើម្បីឱ្យ **ឥតគិតថ្លៃ ១០០%**, **បើកប្រើបានទាំងលើ PC, Tablet និង iPhone 16/17 Pro**, និង **រហ័សទាន់ចិត្ត** សម្រាប់ទំនិញប្រហែល **៣០០ មុខ (SKUs)**៖

```text
┌────────────────────────────────────────────────────────────────────┐
│  FRONTEND (GitHub Pages - Static Web App)                          │
│  • index.html + Tailwind CSS + js/app.js                           │
│  • Local Cache (localStorage): ផ្ទុកទំនិញ 300 មុខ ដើម្បីស្កេន/ស្វែងរក 0ms │
│  • Offline Sync Queue: លក់បានធម្មតាទោះដាច់ Internet ហើយ Auto-Sync វិញ  │
│  • Hardware Support: USB/Bluetooth Barcode Scanner + 58/80mm Print │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS (GET / POST text/plain CORS)
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│  BACKEND (Google Apps Script - Code.gs Web App)                    │
│  • LockService.getScriptLock(): ការពារកុំឱ្យកាត់ស្តុកជាន់គ្នា          │
│  • Auto-Deduct Stock & Write Stock_Logs on every sale              │
└───────────────────────────────┬────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│  DATABASE (Google Sheets - 6 Tabs)                                 │
│  1. Products   2. Sales   3. Sale_Items   4. Stock_Logs            │
│  5. Settings   6. Users                                            │
└────────────────────────────────────────────────────────────────────┘
```

---

## 2. រចនាសម្ព័ន្ធទិន្នន័យ (Google Sheets Database Schema)

### 2.1 `Products` (បញ្ជីទំនិញ ~៣០០ មុខ)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | String | `PRD_xxxxxxxx` |
| `barcode` | String | លេខកូដ Barcode (ឧ. `8850123456789` ឬ `SKU001`) |
| `name` | String | ឈ្មោះទំនិញ |
| `category` | String | ប្រភេទទំនិញ (ភេសជ្ជៈ, គ្រឿងទេស, គ្រឿងសម្អាង...) |
| `unit` | String | ឯកតា (ដប, កញ្ចប់, កេស, ប្រអប់...) |
| `cost_price` | Number | តម្លៃដើម (USD) |
| `sell_price` | Number | តម្លៃលក់ (USD) |
| `stock_qty` | Number | ចំនួនស្តុកនៅសល់បច្ចុប្បន្ន |
| `min_stock` | Number | កម្រិតព្រមានជិតអស់ស្តុក (ឧ. `5`) |
| `image_url` | String | Link រូបភាពទំនិញ (ពី Google Drive ឬ URL ផ្ទាល់) |
| `status` | String | `ACTIVE` / `INACTIVE` |
| `updated_at` | Datetime | កាលបរិច្ឆេទកែប្រែចុងក្រោយ |

### 2.2 `Sales` (ក្បាលវិក្កយបត្រលក់)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | String | `INV_20261203_001` (លេខវិក្កយបត្រ) |
| `sale_date` | Datetime | ថ្ងៃម៉ោងលក់ |
| `cashier` | String | ឈ្មោះអ្នកគិតលុយ |
| `subtotal_usd` | Number | តម្លៃសរុបមុនបញ្ចុះតម្លៃ (USD) |
| `discount_usd` | Number | បញ្ចុះតម្លៃ (USD) |
| `total_usd` | Number | ទឹកប្រាក់ត្រូវបង់សរុប (USD) |
| `total_khr` | Number | ទឹកប្រាក់ត្រូវបង់សរុប (KHR) |
| `exchange_rate` | Number | អត្រាប្តូរប្រាក់ពេលលក់ (ឧ. `4100`) |
| `payment_method` | String | `Cash` / `ABA KHQR` / `Wing` / `ACLEDA` |
| `paid_usd` | Number | ប្រាក់ភ្ញៀវឱ្យ (USD) |
| `change_usd` | Number | ប្រាក់អាប់ (USD) |
| `total_cost_usd` | Number | ថ្លៃដើមសរុប (សម្រាប់គណនាចំណេញសុទ្ធ) |
| `profit_usd` | Number | ប្រាក់ចំណេញសុទ្ធ (`total_usd - total_cost_usd`) |
| `note` | String | កំណត់សម្គាល់ |

### 2.3 `Sale_Items` (មុខទំនិញក្នុងវិក្កយបត្រ)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | String | `ITEM_xxxxxxxx` |
| `sale_id` | String | ភ្ជាប់ទៅ `Sales.id` |
| `product_id` | String | ភ្ជាប់ទៅ `Products.id` |
| `product_name` | String | ឈ្មោះទំនិញពេលលក់ |
| `qty` | Number | ចំនួនលក់ |
| `unit_price` | Number | តម្លៃលក់ ១ ឯកតា (USD) |
| `unit_cost` | Number | តម្លៃដើម ១ ឯកតា (USD) |
| `line_total` | Number | `qty * unit_price` |

### 2.4 `Stock_Logs` (ប្រវត្តិចេញ-ចូលស្តុក)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | String | `LOG_xxxxxxxx` |
| `product_id` | String | ភ្ជាប់ទៅ `Products.id` |
| `product_name` | String | ឈ្មោះទំនិញ |
| `type` | String | `IN` (នាំចូល) / `OUT` (លក់ចេញ) / `ADJUST` (កែតម្រូវ) |
| `qty_change` | Number | ចំនួនប្រែប្រួល (`+10` ឬ `-2`) |
| `before_qty` | Number | ស្តុកមុនពេលប្រែប្រួល |
| `after_qty` | Number | ស្តុកក្រោយពេលប្រែប្រួល |
| `ref_id` | String | លេខវិក្កយបត្រ ឬកំណត់សម្គាល់ |
| `user` | String | អ្នកប្រតិបត្តិ |
| `created_at` | Datetime | ថ្ងៃម៉ោងប្រតិបត្តិ |

### 2.5 `Settings` & `Users`
* **`Settings`:** `shop_name`, `shop_phone`, `shop_address`, `exchange_rate` (4100), `receipt_footer`, `printer_width` (`58mm` / `80mm`).
* **`Users`:** `username`, `password_hash` (SHA-256), `role` (`admin` / `cashier`), `full_name`.

---

## 3. លំហូរការងារលម្អិត (End-to-End Workflows)

### 3.1 លំហូរការងារលក់ & ស្កេន Barcode (POS Checkout Process)
1. **បើកផ្ទាំងលក់ (POS Screen):**
   * App ទាញ `Products` (~៣០០ មុខ) មកទុកក្នុង Memory & `localStorage`។
   * ប្រអប់ស្វែងរក/ស្កេន Barcode ត្រូវបាន Focus ស្វ័យប្រវត្តិ។
2. **ស្កេន Barcode ឬ ជ្រើសរើសទំនិញ:**
   * **USB / Bluetooth Barcode Scanner:** ពេលស្កេន ម៉ាស៊ីនស្កេននឹងវាយលេខកូដ + `Enter` -> App រកឃើញទំនិញភ្លាមៗ (0ms) ហើយបញ្ចូលកន្ត្រក + បន្លឺសំឡេង *Beep*។
   * **Camera Scanner (លើ iPhone/iPad):** ចុចប៊ូតុង 📷 Scan (ប្រើ `html5-qrcode`) ដើម្បីស្កេនតាមកាមេរ៉ាទូរស័ព្ទ។
   * **ស្វែងរកដោយដៃ:** វាយឈ្មោះខ្មែរ/អង់គ្លេស ឬចុចលើ Category tabs។
3. **គ្រប់គ្រងកន្ត្រក (Cart) & គណនាលុយ:**
   * ចុច `+` / `-` កែចំនួន (ពិនិត្យកុំឱ្យលើសស្តុក, ឬអនុញ្ញាតឱ្យលក់រួចព្រមាន)។
   * បញ្ចូល Discount ($ ឬ %) -> គណនាសរុបជា **USD** និង **KHR** ព្រមគ្នា។
4. **ទូទាត់ & ព្រីនវិក្កយបត្រ (Checkout & Thermal Print 58mm/80mm):**
   * ជ្រើស `Cash` (វាយលុយភ្ញៀវឱ្យ -> គណនាលុយអាប់) ឬ `ABA KHQR`។
   * ចុច **«គិតលុយ & ព្រីន»** -> បើកផ្ទាំង Thermal Receipt (`@media print` ទំហំ `58mm` ឬ `80mm` ស្អាតដូចម៉ាតទំនើប) ដើម្បីព្រីនចេញតាម Browser / Bluetooth Printer។

### 3.2 លំហូរ Update ស្តុក និង Sync (Real-time & Offline-First Sync)
```text
[ចុចគិតលុយ]
    ├──▶ 1. កាត់ស្តុកក្នុង Memory & localStorage ភ្លាមៗ (អ្នកលក់បន្តលក់ភ្ញៀវបន្ទាប់បានភ្លាម)
    ├──▶ 2. បន្ថែមវិក្កយបត្រចូល Sync Queue
    └──▶ 3. ផ្ញើ POST (action: 'createSale') ទៅ Google Apps Script
              │
              ├── (ជោគជ័យ) ──▶ LockService ចាក់សោ
              │                 ├── កត់ចូល Sales + Sale_Items
              │                 ├── កាត់ stock_qty ក្នុង Products
              │                 └── កត់ OUT ចូល Stock_Logs
              │
              └── (ដាច់ Internet) ──▶ រក្សាទុកក្នុង Offline Queue
                                       Auto-Sync វិញភ្លាមពេលមាន Internet
```

### 3.3 លំហូរនាំចូលស្តុក & គ្រប់គ្រងទំនិញ (Stock-In & Product Management)
* **Bulk Import ៣០០ មុខដំបូង៖** អាច Import ពី Excel/CSV ឬ Paste ផ្ទាល់ចូល Google Sheet `Products`។
* **ការដាក់រូបភាពផលិតផល (Product Image Upload):**
  1. បងអាចជ្រើសរូបភាពពី PC ឬថតរូបផ្ទាល់ពីទូរស័ព្ទ iPhone (ឬ Paste Link រូបភាពស្រាប់)។
  2. Frontend បង្រួមទំហំរូបភាពស្វ័យប្រវត្តិ (Auto-Resize `300×300 px`, Compress ~30KB) ដើម្បីឱ្យ Load លឿនខ្លាំង។
  3. `Code.gs` (`uploadProductImage`) ទទួលរូបភាព រួចរក្សាទុកក្នុង Folder **`POS_Product_Images`** លើ Google Drive របស់បងដោយស្វ័យប្រវត្តិ និងរក្សាទុក Link (`image_url`) ចូលក្នុង Sheet `Products`។
* **Stock-In (ទិញឥវ៉ាន់ចូល)៖** ស្កេន Barcode ទំនិញ -> វាយចំនួនចូលថ្មី -> Update `cost_price` (បើមាន) -> បូក `stock_qty` + កត់ `Stock_Logs (IN)`។
* **Low Stock Alert (ព្រមានអស់ស្តុក)៖** បង្ហាញបញ្ជីទំនិញដែល `stock_qty <= min_stock` នៅលើ Dashboard ជាមួយប៊ូតុង Export បញ្ជីសម្រាប់ទិញចូលវិញ។

---

## 4. បញ្ជី API Endpoints (`backend/Code.gs`)

### HTTP GET Actions
* `getProducts` — ទាញបញ្ជីទំនិញទាំង ~៣០០ មុខ
* `getSales` — ទាញប្រវត្តិវិក្កយបត្រលក់ (អាចច្រោះតាមថ្ងៃ)
* `getSaleItems` — ទាញទំនិញលម្អិតតាម `sale_id`
* `getStockLogs` — ទាញប្រវត្តិចេញ-ចូលស្តុក
* `getSettings` — ទាញការកំណត់ហាង & អត្រាប្តូរប្រាក់
* `setup` — បង្កើត Sheets ទាំង ៦ និងគណនី Admin ដោយស្វ័យប្រវត្តិ

### HTTP POST Actions
* `login` — ផ្ទៀងផ្ទាត់គណនី (SHA-256)
* `createSale` — បង្កើតវិក្កយបត្រ + កាត់ស្តុក + កត់ `Stock_Logs` (ប្រើ `LockService`)
* `voidSale` — បោះបង់វិក្កយបត្រ + បូកស្តុកត្រឡប់វិញ
* `addProduct` / `updateProduct` / `deleteProduct` — គ្រប់គ្រងទំនិញ
* `uploadProductImage` — បង្ហោះរូបភាពផលិតផលចូល Google Drive (`POS_Product_Images`) និងត្រឡប់ Link រូបភាព
* `stockIn` / `adjustStock` — បន្ថែម ឬកែតម្រូវស្តុក + កត់ `Stock_Logs`
* `saveSettings` — រក្សាទុកឈ្មោះហាង, អត្រាប្តូរប្រាក់, ទំហំក្រដាសព្រីន (`58mm`/`80mm`)

---

## 5. ផ្ទាំងអេក្រង់សំខាន់ៗ (UI Screens)
1. **🔐 Login Screen:** ចូលប្រើតាម Role (`Admin` ឬ `Cashier`)
2. **🛒 POS Checkout View (ផ្ទាំងលក់សំខាន់):** ខាងឆ្វេងជាតារាងទំនិញ + ប្រអប់ស្កេន Barcode, ខាងស្តាំជាកន្ត្រកគិតលុយ + លុយអាប់ + ប៊ូតុងព្រីនវិក្កយបត្រ
3. **📦 Inventory & Stock-In View:** តារាងទំនិញ ~៣០០ មុខ, Filter តាមប្រភេទ, Filter **ទំនិញជិតអស់ស្តុក**, ប៊ូតុង `+ ទិញចូលស្តុក` និង Import/Export Excel
4. **📊 Dashboard & Reports View:** ចំណូលប្រចាំថ្ងៃ/ខែ (USD & KHR), ប្រាក់ចំណេញសុទ្ធ, ទំនិញលក់ដាច់ Top 10, ប្រវត្តិវិក្កយបត្រ + ព្រីនឡើងវិញ
5. **⚙️ Settings View:** កំណត់ឈ្មោះហាងលើវិក្កយបត្រ, អត្រាប្តូរប្រាក់, ទំហំម៉ាស៊ីនព្រីន (`58mm` / `80mm`), និង Web App API URL

---

## 6. ជំហានបន្ទាប់ (Implementation Plan)
1. បង្កើត Folder គម្រោង `pos_app` (`index.html`, `js/app.js`, `css/print.css`, `backend/Code.gs`)។
2. រៀបចំ `Code.gs` និងបង្កើត Google Sheet ថ្មីមួយសម្រាប់ POS (បន្ថែមទំនិញគំរូ និង Import ៣០០ មុខ)។
3. រៀបចំផ្ទាំង POS Checkout + Barcode Scanner (USB & Camera) + 58mm/80mm Receipt Print។
4. រៀបចំ Inventory, Stock-In, Low Stock Alerts និង Dashboard Reports។
5. Deploy ទៅ GitHub Pages (ដូច `wedding_app`) ដើម្បីប្រើលើ PC និង iPhone ២៤ ម៉ោង។
