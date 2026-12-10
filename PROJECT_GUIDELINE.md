# 📘 សៀវភៅណែនាំគម្រោង (Project Book Guideline)
**ម្ចាស់គម្រោង៖** MOROKOT (PEUNG VIREAK)  
**អ្នករៀបចំប្រព័ន្ធ៖** Pheara  

> 💡 **គោលបំណង៖** ឯកសារនេះចងក្រងទុកនូវរាល់ Link, Command, និងជំហានសំខាន់ៗ ដើម្បីកុំឱ្យបងភ្លេចពេលផ្លាស់ប្តូរកុំព្យូទ័រ ឬពេលត្រូវការ Update ប្រព័ន្ធនៅថ្ងៃក្រោយ។

---

## ១. Link សំខាន់ៗរបស់ប្រព័ន្ធ (Important Links)
* **🌐 កម្មវិធីផ្ទាល់ (GitHub Pages - បើកលើ iPhone & PC):**  
  `https://youkanyee-ai.github.io/wedding_app`
* **💻 កូដគម្រោងលើ GitHub:**  
  `https://github.com/youkanyee-ai/wedding_app.git`
* **📊 Google Sheet Database (កន្លែងផ្ទុកទិន្នន័យ):**  
  `https://docs.google.com/spreadsheets/d/1hYuqL3CCHMCpjiV_x2UTIFzjOoC66GZsxW03NpafrU0/edit`
* **⚙️ Google Apps Script Web App URL (បច្ចុប្បន្ន):**  
  `https://script.google.com/macros/s/AKfycbxMOBYHLId-pwQnV45Ch-RUEJ1OH_zMp2BW2qDb8fdsDy13bTwqXcPs6uiJQlP8rmzO/exec`

---

## ២. របៀបទាញ Project ទៅធ្វើលើកុំព្យូទ័រថ្មី (Setup on a New Computer)

### ជំហានទី ១៖ ដំឡើង Git (ធ្វើតែម្តងគត់)
1. ចូលទៅកាន់ `https://git-scm.com` ➡️ ចុចប៊ូតុងពណ៌ក្រហម **`Install for Windows`**
2. ដំឡើងដោយចុច **`Next`** រហូត ➡️ **`Install`** ➡️ **`Finish`**

### ជំហានទី ២៖ ទាញយក Project មកលើ Desktop
1. បើកកម្មវិធី **Git Bash**
2. វាយ Command ទាំង ២ នេះម្តងមួយជួរ៖
   ```bash
   cd ~/Desktop
   git clone https://github.com/youkanyee-ai/wedding_app.git
   ```
3. កំណត់ឈ្មោះ និង Email លើ Git (ធ្វើតែម្តងគត់)៖
   ```bash
   git config --global user.name "youkanyee-ai"
   git config --global user.email "youkanyee-ai@users.noreply.github.com"
   ```
4. បើក Folder **`wedding_app`** លើ Desktop ក្នុងកម្មវិធី **Antigravity** ឬ **VS Code** ជាការស្រេច!

---

## ៣. របៀប Sync កូដពេលធ្វើការឆ្លាស់កុំព្យូទ័រ (Daily Workflow)

* **ពេលបើកកុំព្យូទ័រថ្មីមុនចាប់ផ្តើមការងារ (ទាញកូដថ្មីបំផុត)៖**
  ```bash
  git pull origin main
  ```
* **ពេលកែកូដរួចរាល់ ចង់បញ្ជូនឡើង GitHub Pages (Update លើ Web/iPhone)៖**
  ```bash
  git add .
  git commit -m "Update app"
  git push origin main
  ```
  *(ឬគ្រាន់តែប្រាប់ Antigravity ថា៖ «ជួយ git commit និង git push ឡើង GitHub Pages ផង!»)*

---

## ៤. របៀប Update Backend (Google Apps Script `backend/Code.gs`)
*(ធ្វើតែនៅពេលមានការកែប្រែឯកសារ `backend/Code.gs` ប៉ុណ្ណោះ — បើកែតែ `index.html` ឬ `js/app.js` មិនបាច់ធ្វើជំហាននេះទេ!)*

1. បើក Google Sheet ខាងលើ ➡️ ចុច Menu **`Extensions`** ➡️ **`Apps Script`**
2. លុបកូដចាស់ (`Ctrl + A` ➡️ `Delete`) រួច Copy កូដពី [backend/Code.gs](backend/Code.gs) មក Paste (`Ctrl + V`)
3. ចុច **Save (`Ctrl + S`)**
4. ចុចប៊ូតុង **`Deploy`** (ខាងស្តាំលើ) ➡️ **`Manage deployments`**
5. ចុចរូប **ខ្មៅដៃ (Edit)** ➡️ ត្រង់ **Version** ត្រូវរើសយក **`New version`** ➡️ ចុច **`Deploy`**!

---

## ៥. ពាក្យគំរូសម្រាប់ប្រាប់ Antigravity (Prompt Cheat Sheet)

* **ពេលទើបបើក Project លើកុំព្យូទ័រថ្មី៖**
  > *"សួស្តី! បងទើបបើក Project `wedding_app` លើកុំព្យូទ័រថ្មី។ ជួយពិនិត្យមើល `git status` និងកូដក្នុង Folder នេះ (`index.html`, `js/app.js`, `backend/Code.gs`) រួចចាំជួយបង Update បន្តណា៎!"*

* **ពេលចង់ចាប់ផ្តើមបង្កើតកូន POS (~៣០០ មុខ) តាម Spec៖**
  > *"សួស្តី! ជួយអានឯកសារ `pos_app_tech_specs.md` រួចចាប់ផ្តើមបង្កើតគម្រោង `pos_app` ជូនបងតាម Spec នេះ!"*

---

## ៦. ដំណោះស្រាយបញ្ហាញឹកញាប់ (Troubleshooting)
| បញ្ហា | មូលហេតុ និងដំណោះស្រាយ |
| :--- | :--- |
| **ទើប Push កូដរួច តែលើ iPhone/PC នៅឃើញដូចមុន** | រង់ចាំ ~៣០–៦០ វិនាទីឱ្យ GitHub Pages Build រួច ចុច **Refresh** (`F5` លើ PC ឬទាញអេក្រង់ចុះលើ iPhone) |
| **កែលើទូរស័ព្ទ តែ PC មិនទាន់ឃើញ** | ចុចប៊ូតុង **Sync (រូបព្រួញវិល 🔄)** នៅជ្រុងស្តាំខាងលើនៃកម្មវិធី |
| **Git Error `dubious ownership`** | រត់ Command ដោយបន្ថែម `-c safe.directory=*` (ឧ. `git -c safe.directory=* status`) |
| **OneDrive Lock `.git/index.lock`** | ប្រើ Folder ក្រៅ OneDrive (ដូច `Desktop` លើកុំព្យូទ័រថ្មី) នឹងលែងមានបញ្ហានេះទៀតហើយ |
