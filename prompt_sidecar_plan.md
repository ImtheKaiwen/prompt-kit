# Prompt Sidecar — Proje ve Tasarım Planı

## 1. Proje Özeti

**Prompt Sidecar**, vibe coding / AI destekli geliştirme sırasında sık kullanılan promptların proje bazlı saklanmasını, aranmasını, filtrelenmesini ve tek tıkla kopyalanmasını sağlayan hafif bir masaüstü uygulamasıdır.

Temel amaç:

> Kullanıcının promptlarını sohbet geçmişlerinde, not uygulamalarında veya `.md` dosyalarında aramak zorunda kalmadan birkaç saniye içinde erişebilmesi.

Uygulama ilk sürümde herhangi bir AI özelliği içermez.

Odak:

- Hız
- Basitlik
- Yerel çalışma
- Minimum ekran alanı
- Klavye ile hızlı erişim
- Düzenli prompt arşivi

---

# 2. Ana Ürün İlkesi

Uygulamanın temel kullanım akışı mümkün olduğunca kısa olmalıdır.

```text
Shortcut
   ↓
Uygulama açılır
   ↓
Prompt aranır
   ↓
Prompt seçilir
   ↓
Copy
   ↓
Paste
```

Hedef:

**Bir prompta 2–3 saniye içinde ulaşmak.**

---

# 3. Teknoloji Stack

## Desktop

- Electron

Electron kullanılacak çünkü aşağıdaki masaüstü özellikleri gereklidir:

- Always-on-top pencere
- System tray
- Global keyboard shortcut
- Frameless window
- Native clipboard erişimi
- Uygulamanın arka planda açık kalması
- İşletim sistemi başlangıcında çalıştırma

---

## Frontend

- React
- TypeScript
- Vite

State management:

- Zustand

Styling:

- Tailwind CSS

Icon:

- Lucide Icons

---

## Local Storage

İlk sürümde:

- `electron-store`

veya sade bir JSON tabanlı local storage yapısı kullanılabilir.

İleride gerekirse:

- SQLite

geçişi yapılabilir.

İlk sürüm için SQLite gereksiz karmaşıklık oluşturabilir.

---

# 4. MVP Özellikleri

İlk sürüm aşağıdaki özelliklerle sınırlandırılmalıdır.

## Project Management

Kullanıcı:

- proje oluşturabilir
- proje adını değiştirebilir
- proje silebilir
- proje seçebilir

Örnek:

```text
Kaiwen
Campus Meal
Godot Battle Royale
Portfolio
Work Project
```

---

## Prompt Management

Her proje içerisinde kullanıcı:

- prompt oluşturabilir
- prompt düzenleyebilir
- prompt silebilir
- prompt kopyalayabilir

Prompt yapısı:

```text
Title
Content
Category
Favorite
Pinned
Created At
Updated At
Last Used At
```

---

# 5. Prompt Veri Modeli

```ts
export interface Prompt {
  id: string
  projectId: string

  title: string
  content: string

  category?: string

  isFavorite: boolean
  isPinned: boolean

  createdAt: string
  updatedAt: string
  lastUsedAt?: string
}
```

---

# 6. Project Veri Modeli

```ts
export interface Project {
  id: string

  name: string
  description?: string

  createdAt: string
  updatedAt: string
}
```

---

# 7. Category Sistemi

Başlangıç kategorileri:

```text
Coding
Design
Debug
Review
Testing
Database
Architecture
Documentation
Other
```

İleride kullanıcı özel kategori oluşturabilir.

Kategori ilk sürümde ayrı bir entity olmak zorunda değildir.

Basit şekilde:

```ts
category: string
```

kullanılabilir.

---

# 8. Arama Sistemi

Arama aşağıdaki alanlarda yapılmalıdır:

- Prompt title
- Prompt content
- Category

Örnek:

```text
database
```

araması:

```text
Database Migration
PostgreSQL Debug Prompt
API Database Rules
```

gibi sonuçlar döndürebilir.

---

# 9. Filtreleme

Üst bölümde basit filtreler bulunmalıdır.

```text
All
Pinned
Favorites
Recent
Coding
Design
Debug
```

Kategori sayısı fazla olduğunda yatay liste yerine dropdown kullanılabilir.

---

# 10. Favorite

Prompt yıldız ikonuyla favoriye alınabilir.

Örnek:

```text
☆ → Favorite değil

★ → Favorite
```

Favorite filtrelemesi olmalıdır.

---

# 11. Pin

Sık kullanılan promptlar listenin üstüne sabitlenebilir.

Pinned promptlar:

```text
Pinned

Design System
Coding Rules
Code Review
```

şeklinde gösterilebilir.

---

# 12. Recent Prompts

Bir prompt kopyalandığında:

```ts
lastUsedAt
```

güncellenmelidir.

Recent filtresi son kullanılan promptları gösterir.

Bu özellik önemlidir çünkü kullanıcıların çoğu yüzlerce prompttan yalnızca birkaç tanesini düzenli kullanacaktır.

---

# 13. Copy Davranışı

Prompt kartında ana aksiyon:

```text
Copy
```

olmalıdır.

Copy sonrası:

```text
Copy
```

butonu kısa süreliğine:

```text
✓ Copied
```

olabilir.

Toast kullanılmamalıdır.

Her kopyalama işleminde toast göstermek kullanıcı deneyimini gereksiz yere bozabilir.

---

# 14. Autosave

Prompt editörü autosave desteklemelidir.

Akış:

```text
Kullanıcı yazıyor
        ↓
500–800ms debounce
        ↓
Local storage update
```

Save butonu zorunlu olmamalıdır.

Editörün üstünde küçük bir durum göstergesi kullanılabilir:

```text
Saving...
Saved
```

---

# 15. Ana Uygulama Layout

Desktop görünümü:

```text
┌─────────────────────────────────────────────────────────┐
│ Prompt Sidecar                          Search       +   │
├───────────────┬─────────────────────────────────────────┤
│               │                                         │
│ Projects      │ Kaiwen                                  │
│               │                                         │
│ Kaiwen        │ All  Pinned  Favorites  Coding  Design │
│ Campus Meal   │                                         │
│ Godot         │ ┌─────────────────────────────────────┐ │
│ Portfolio     │ │ Design System                       │ │
│               │ │                                     │ │
│ + New Project │ │ Use a clean and minimal interface..│ │
│               │ │                                     │ │
│               │ │ Design                       Copy   │ │
│               │ └─────────────────────────────────────┘ │
│               │                                         │
│               │ ┌─────────────────────────────────────┐ │
│               │ │ API Rules                           │ │
│               │ │ ...                                 │ │
│               │ └─────────────────────────────────────┘ │
└───────────────┴─────────────────────────────────────────┘
```

---

# 16. Sidebar

Sidebar sade tutulmalıdır.

İçerik:

```text
App Logo

Projects

Kaiwen
Campus Meal
Godot Game
Portfolio

+ New Project

----------------

Settings
```

Sidebar genişliği:

```text
220px – 250px
```

aralığında tutulabilir.

---

# 17. Prompt Listesi

Prompt kartları birbirinden büyük gölgelerle ayrılmamalıdır.

OpenAI benzeri sade bir yapı kullanılmalıdır.

Önerilen kart:

```text
Design System                                  ☆

Use a minimal interface with clear spacing
and consistent typography...

Design                                  Copy
```

Hover sırasında:

```text
Edit
Pin
Delete
```

aksiyonları görünür hale gelebilir.

---

# 18. Prompt Editor

Prompt düzenleme ekranı mümkün olduğunca sade olmalıdır.

```text
Title

[ Design System                         ]

Category

[ Design ▼ ]

Prompt

┌──────────────────────────────────────┐
│                                      │
│ Use a minimal interface...           │
│                                      │
│                                      │
└──────────────────────────────────────┘

                              Saved
```

Editor modal yerine gerektiğinde sağ panel olarak da açılabilir.

Öneri:

Desktop genişliğinde:

```text
Prompt list
      +
Editor side panel
```

kullanılabilir.

---

# 19. Compact Mode

Uygulamanın en önemli özelliklerinden biridir.

Amaç:

Kod yazarken uygulamanın ekran alanını minimum kullanması.

Örnek:

```text
┌────────────────────────────┐
│ Search prompts...          │
├────────────────────────────┤
│ ★ Design System            │
│ ★ Coding Rules             │
│   API Prompt               │
│   Debug Prompt             │
│   Review Code              │
└────────────────────────────┘
```

Compact mode:

- sidebar gizler
- yalnızca aktif proje promptlarını gösterir
- search gösterir
- pinned / recent promptları öne çıkarır

---

# 20. Global Shortcut

Örnek:

```text
Ctrl + Shift + P
```

Mac:

```text
Command + Shift + P
```

Shortcut davranışı:

```text
Uygulama kapalı/gizli
        ↓
Shortcut
        ↓
Uygulama görünür
        ↓
Search otomatik focus
```

Tekrar basıldığında:

```text
Uygulama gizlenir
```

---

# 21. Always On Top

Compact mode açıkken:

```ts
alwaysOnTop: true
```

kullanılabilir.

Normal uygulama modunda isteğe bağlı olmalıdır.

Settings:

```text
Always on top

[ On / Off ]
```

---

# 22. System Tray

Uygulama kapatıldığında tamamen kapanmak yerine tray'e küçülebilir.

Tray menüsü:

```text
Open Prompt Sidecar
Compact Mode
Settings
Quit
```

---

# 23. Window Ayarları

Electron BrowserWindow örneği:

```ts
const mainWindow = new BrowserWindow({
  width: 1050,
  height: 720,

  minWidth: 700,
  minHeight: 500,

  frame: false,

  webPreferences: {
    preload: path.join(__dirname, "preload.js"),
    contextIsolation: true,
    nodeIntegration: false
  }
})
```

Güvenlik açısından:

```text
contextIsolation = true
nodeIntegration = false
```

kullanılmalıdır.

Renderer doğrudan Node.js API'lerine erişmemelidir.

---

# 24. Electron IPC Yapısı

React tarafı doğrudan Electron API kullanmamalıdır.

Akış:

```text
React
 ↓
Preload
 ↓
IPC
 ↓
Electron Main
```

Örneğin:

```text
clipboard.copy()
window.hide()
window.setAlwaysOnTop()
storage.save()
```

işlemleri preload üzerinden expose edilmelidir.

---

# 25. Önerilen Electron Dosya Yapısı

```text
electron/
│
├── main.ts
├── preload.ts
│
├── windows/
│   ├── mainWindow.ts
│   └── compactWindow.ts
│
├── services/
│   ├── clipboard.ts
│   ├── storage.ts
│   ├── shortcuts.ts
│   └── tray.ts
│
└── ipc/
    ├── clipboard.ipc.ts
    ├── window.ipc.ts
    └── storage.ipc.ts
```

---

# 26. React Dosya Yapısı

```text
src/
│
├── components/
│   │
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── Sidebar.tsx
│   │   └── TopBar.tsx
│   │
│   ├── prompt/
│   │   ├── PromptCard.tsx
│   │   ├── PromptList.tsx
│   │   ├── PromptEditor.tsx
│   │   └── PromptActions.tsx
│   │
│   ├── project/
│   │   ├── ProjectItem.tsx
│   │   └── ProjectList.tsx
│   │
│   ├── search/
│   │   ├── SearchInput.tsx
│   │   └── FilterBar.tsx
│   │
│   └── common/
│       ├── Button.tsx
│       ├── IconButton.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── Dropdown.tsx
│
├── pages/
│   ├── Home.tsx
│   ├── Project.tsx
│   └── Settings.tsx
│
├── stores/
│   ├── projectStore.ts
│   ├── promptStore.ts
│   └── uiStore.ts
│
├── hooks/
│   ├── usePrompts.ts
│   ├── useProjects.ts
│   └── useSearch.ts
│
├── services/
│   ├── clipboard.ts
│   └── storage.ts
│
├── types/
│   ├── project.ts
│   └── prompt.ts
│
├── lib/
│   ├── search.ts
│   └── utils.ts
│
├── App.tsx
└── main.tsx
```

---

# 27. Tasarım Dili

Ana hedef:

> Siyah-beyaz, sade, ferah, düzenli ve işlevsel bir masaüstü aracı.

Referans hissi:

- modern AI araçları
- sade developer tooling
- minimal productivity apps

Ancak herhangi bir ürünün birebir kopyası yapılmamalıdır.

---

# 28. Renk Sistemi

## Light Mode

```css
--background: #ffffff;
--surface: #f7f7f7;
--surface-hover: #f2f2f2;

--text-primary: #111111;
--text-secondary: #666666;
--text-muted: #8c8c8c;

--border: #e8e8e8;
--border-strong: #d8d8d8;

--accent: #111111;
```

---

## Dark Mode

```css
--background: #171717;
--surface: #212121;
--surface-hover: #2a2a2a;

--text-primary: #f5f5f5;
--text-secondary: #b4b4b4;
--text-muted: #888888;

--border: #303030;
--border-strong: #404040;

--accent: #ffffff;
```

Renk sayısı minimum tutulmalıdır.

Kategori için aşırı renkli badge sistemi kullanılmamalıdır.

---

# 29. Accent Kullanımı

Ana accent mümkün olduğunca siyah/beyaz kalmalıdır.

Örneğin primary button:

Light:

```text
Black background
White text
```

Dark:

```text
White background
Black text
```

Kategori gibi ikincil alanlarda:

```text
gray background
gray text
```

kullanılabilir.

---

# 30. Typography

Öneri:

```css
font-family:
  Inter,
  ui-sans-serif,
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  sans-serif;
```

Boyut sistemi:

```text
12px → metadata
13px → secondary
14px → normal UI
16px → section title
20px → page title
24px → büyük heading
```

Prompt content:

```text
14px – 15px
line-height: 1.6
```

olmalıdır.

Prompt metninin okunabilirliği uygulamanın temel tasarım önceliğidir.

---

# 31. Font Weight

Aşırı kalın typography kullanılmamalıdır.

```text
400 → body
500 → labels / buttons
600 → headings
```

Çoğu durumda:

```text
700+
```

kullanılmamalıdır.

---

# 32. Spacing Sistemi

Tutarlı spacing kullanılmalıdır.

```text
4
8
12
16
20
24
32
40
```

Temel spacing:

```text
8px grid
```

üzerinden düşünülebilir.

---

# 33. Border Radius

Çok yuvarlak bir tasarım kullanılmamalıdır.

Öneri:

```text
Input: 8px
Button: 8px
Card: 10px
Modal: 12px
```

Pill sadece gerçekten gerektiği alanlarda kullanılmalıdır.

Örneğin:

```text
category badge
filter chip
```

---

# 34. Borders

Kart ayrımı için shadow yerine ince border tercih edilmelidir.

```css
border: 1px solid var(--border);
```

Hover:

```css
border-color: var(--border-strong);
```

---

# 35. Shadow

Shadow minimum kullanılmalıdır.

Kartlarda:

```text
No shadow
```

Modal veya floating window:

```text
çok hafif shadow
```

kullanılabilir.

---

# 36. Animasyon

Animasyonlar kısa ve işlevsel olmalıdır.

```text
150ms – 200ms
```

Örnek:

```css
transition:
  background-color 160ms ease,
  border-color 160ms ease,
  opacity 160ms ease;
```

Büyük scale animasyonları kullanılmamalıdır.

---

# 37. Hover Davranışı

Hover:

```text
hafif background değişimi
```

olmalıdır.

Örneğin sidebar item:

Normal:

```text
transparent
```

Hover:

```text
#f5f5f5
```

Selected:

```text
#ededed
```

---

# 38. Button Sistemi

## Primary

```text
black background
white text
```

Örnek:

```text
+ New Prompt
```

---

## Secondary

```text
transparent / surface
border
```

---

## Ghost

Icon actions için:

```text
Edit
Delete
Pin
Favorite
```

---

# 39. Icon Sistemi

Lucide kullanılabilir.

Önerilen iconlar:

```text
Search
Plus
Copy
Check
Star
Pin
Trash
Pencil
Settings
PanelLeft
Moon
Sun
Command
```

Icon boyutları:

```text
16px
18px
```

Ana navigasyon dışında 20px üzeri iconlardan kaçınılmalıdır.

---

# 40. Empty States

Yeni proje:

```text
No prompts yet

Save the prompts you use repeatedly
and keep them one shortcut away.

[ Create Prompt ]
```

Metin kısa tutulmalıdır.

---

# 41. Search UX

Search önemli olduğu için:

- global shortcut sonrası otomatik focus
- ESC ile temizleme / kapatma
- arrow keys ile seçim
- Enter ile copy

gelecekte desteklenebilir.

İlk MVP'de minimum:

```text
input search
```

yeterlidir.

---

# 42. Keyboard Navigation

MVP sonrası eklenebilir:

```text
↑ ↓
Prompt seç

Enter
Copy

Cmd/Ctrl + K
Search

Cmd/Ctrl + N
New Prompt

ESC
Close / cancel
```

Bu uygulamanın uzun vadede güçlü taraflarından biri tamamen keyboard-first çalışabilmesi olabilir.

---

# 43. Settings Sayfası

İlk sürüm:

```text
Appearance
────────────

Theme
Light / Dark / System


Window
────────────

Always on top
On / Off

Launch at startup
On / Off


Shortcut
────────────

Open Prompt Sidecar
Ctrl + Shift + P


Compact Mode
────────────

Width
360 px
```

Settings sayfası gereksiz özelliklerle doldurulmamalıdır.

---

# 44. Dark Mode

Tema seçenekleri:

```text
Light
Dark
System
```

Varsayılan:

```text
System
```

---

# 45. Responsive Desktop Davranışı

Bu web sitesi değildir.

Bu nedenle klasik responsive breakpoint mantığı yerine pencere genişliği davranışı düşünülmelidir.

Örnek:

```text
> 900px
Sidebar + Prompt List + Editor

650–900px
Sidebar + Prompt List

< 650px
Compact-like layout
```

---

# 46. Compact Window Boyutu

Öneri:

```text
width: 360–420px
height: 550–700px
```

Kullanıcı genişliği değiştirebilir.

---

# 47. State Management

## projectStore

```text
projects
activeProjectId

createProject()
deleteProject()
updateProject()
setActiveProject()
```

---

## promptStore

```text
prompts

createPrompt()
updatePrompt()
deletePrompt()

toggleFavorite()
togglePin()

markAsUsed()
```

---

## uiStore

```text
theme
searchQuery
activeFilter
compactMode
editorOpen
```

---

# 48. Search Logic

Başlangıçta ekstra search library kullanılmasına gerek yoktur.

Basit:

```ts
const query = search.toLowerCase()

prompts.filter(prompt =>
  prompt.title.toLowerCase().includes(query) ||
  prompt.content.toLowerCase().includes(query) ||
  prompt.category?.toLowerCase().includes(query)
)
```

yeterlidir.

Prompt sayısı çok yükselirse Fuse.js düşünülebilir.

---

# 49. Sort Mantığı

Default sıralama:

```text
Pinned
↓
Recent
↓
Updated
```

Örneğin:

```text
Pinned prompts
──────────────

Recent prompts
──────────────

All prompts
──────────────
```

Alternatif olarak tek liste içerisinde pinler en üstte tutulabilir.

---

# 50. Delete UX

Delete butonuna yanlışlıkla basılması kolay olabilir.

Prompt delete:

```text
Delete prompt?

This action cannot be undone.

Cancel        Delete
```

Project delete:

```text
Delete project?

All prompts inside this project will also be deleted.
```

mutlaka confirmation gerektirmelidir.

---

# 51. İlk Açılış

İlk launch sırasında uzun onboarding yapılmamalıdır.

Basit ekran:

```text
Prompt Sidecar

Keep your development prompts
one shortcut away.

[ Create your first project ]
```

Altında küçük:

```text
Ctrl + Shift + P to open anytime
```

---

# 52. App Identity

Uygulama küçük bir developer utility hissi vermelidir.

Logo:

- monokrom
- basit
- küçük boyutta okunabilir
- tray icon olarak çalışabilir

Logo aşırı detaylı olmamalıdır.

---

# 53. MVP'de Yapılmayacaklar

İlk sürümde kesinlikle eklenmemesi önerilen özellikler:

- AI prompt generation
- AI prompt improvement
- Cloud sync
- Login
- Account system
- Teams
- Collaboration
- Prompt marketplace
- Social features
- Public profiles
- Browser extension
- Mobile app
- Prompt sharing platform
- Analytics dashboard
- Subscription system

Amaç:

**küçük problemi çok iyi çözmek.**

---

# 54. Geliştirme Aşamaları

## Phase 1 — Foundation

- Electron kurulumu
- React + TypeScript
- Vite
- Tailwind
- Window oluşturma
- Preload
- IPC yapısı

---

## Phase 2 — Local Data

- Project modeli
- Prompt modeli
- electron-store
- CRUD işlemleri

---

## Phase 3 — Core UI

- App shell
- Sidebar
- Project list
- Prompt list
- Prompt card
- Prompt editor

---

## Phase 4 — Productivity

- Search
- Category filter
- Favorite
- Pin
- Recent
- Copy
- Autosave

---

## Phase 5 — Desktop Features

- Global shortcut
- Tray
- Always-on-top
- Compact mode
- Launch at startup

---

## Phase 6 — Polish

- Dark mode
- Keyboard navigation
- Empty states
- Error states
- Micro interactions
- Window persistence

---

# 55. Önerilen İlk Geliştirme Sırası

```text
1. Electron + React çalıştır
2. Main window oluştur
3. Layout oluştur
4. Project CRUD
5. Prompt CRUD
6. electron-store bağla
7. Search
8. Category
9. Favorite
10. Pin
11. Copy
12. Recent
13. Autosave
14. Compact mode
15. Global shortcut
16. Tray
17. Settings
18. Dark mode
19. UI polish
20. Build / installer
```

---

# 56. Definition of Done — MVP

MVP tamamlanmış sayılması için kullanıcı şu akışı sorunsuz gerçekleştirebilmelidir:

```text
Uygulamayı aç

↓

Yeni proje oluştur

↓

Prompt oluştur

↓

Kategori ata

↓

Promptu kaydet

↓

Uygulamayı kapat/gizle

↓

Global shortcut ile tekrar aç

↓

Promptu search ile bul

↓

Copy

↓

Başka uygulamaya paste et
```

Bu akış hızlı, stabil ve sürtünmesiz çalışıyorsa MVP başarılıdır.

---

# 57. Tasarım Kontrol Listesi

Her ekran yapılırken şu kurallar kontrol edilmelidir:

- Gereksiz renk var mı?
- Gereksiz shadow var mı?
- Gereksiz border var mı?
- Typography hierarchy net mi?
- Spacing tutarlı mı?
- Ekranda gereksiz bilgi var mı?
- Ana aksiyon belli mi?
- Hover olmadan kritik özellik kayboluyor mu?
- Prompt okunabilir mi?
- Küçük pencerede çalışıyor mu?
- Dark mode doğru görünüyor mu?

---

# 58. UX Kontrol Listesi

- Bir prompt 3 saniye içinde bulunabiliyor mu?
- Copy tek tıklama mı?
- Search anında sonuç veriyor mu?
- Autosave güvenilir mi?
- App shortcut ile hızlı açılıyor mu?
- Compact mode gerçekten az yer kaplıyor mu?
- Uygulama arka planda gereksiz kaynak tüketiyor mu?
- Yeni kullanıcı uygulamayı açıklama okumadan anlayabiliyor mu?

---

# 59. Uzun Vadeli Opsiyonlar

MVP başarılı olursa düşünülebilecek özellikler:

```text
Prompt variables

{{framework}}
{{language}}
{{project_name}}
```

---

```text
Reusable prompt templates
```

---

```text
Import / Export
```

Örneğin:

```text
JSON
Markdown
```

---

```text
Project backup
```

---

```text
Keyboard command palette
```

---

```text
Drag & drop prompt insertion
```

---

```text
IDE integrations
```

Ancak bunların hiçbiri MVP için gerekli değildir.

---

# 60. Ürün Prensibi

Her yeni özellik için şu soru sorulmalıdır:

> Bu özellik kullanıcının doğru prompta daha hızlı ulaşmasını sağlıyor mu?

Cevap hayır ise özellik ertelenmelidir.

Prompt Sidecar'ın değeri özellik sayısından değil:

**hız + düzen + erişilebilirlik**

üçlüsünden gelmelidir.

---

# Final MVP

```text
Prompt Sidecar

Desktop prompt manager for developers.

Projects
Prompts
Categories
Search
Filters
Favorites
Pinned
Recent
Copy
Autosave

+

Global Shortcut
Compact Mode
Always On Top
System Tray

+

Minimal Black / White Design
```

İlk versiyon için bundan fazlası gerekli değildir.
