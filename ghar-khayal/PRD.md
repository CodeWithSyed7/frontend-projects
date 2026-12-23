# Ghar Khayal — Full PRD (Product Requirements Document)

Version: 1.1 | Date: 23 Dec 2026 | Owner: Syed Eman Ali Shah / Emanflow Digital, Jhelum, Pakistan
Status: v1 working, test pass. Ye PRD Stitch UI + Google AI Studio build ke liye hai.

---

## 1. Ek line mein idea

Buzurgon (Ammi/Abbu) ki dawai aur ghar ke bill waqt par yaad dilane wali sab se asaan app —
bare button, Roman Urdu, awaaz wala reminder, aur aaj ki report WhatsApp par ghar walon ko.
Koi login nahi, koi kharcha nahi, data sirf apne phone mein.

## 2. Problem (research ke saath)

- Pakistan mein buzurgon ki dekh bhaal zyada tar ghar walay (khaas tor par khawateen) karte hain,
  aur dawai ka intizam bhi unhi ke zimme hota hai. Dawai ki pabandi kamzor hai, self-medication aam hai.
  Source: Journal of Aging Research 2025, Sargodha study —
  https://pmc.ncbi.nlm.nih.gov/articles/PMC12605867/
- Health literacy kam ho to dawai yaad rakhna aur bhi mushkil ho jata hai (elderly diabetes study, Lahore).
  Source: https://pubmed.ncbi.nlm.nih.gov/31886737/
- Cardiac patients study (Northwest Pakistan, 600 mareez): 83.5% dawai bhool jate hain,
  39.3% ke paas koi reminder support nahi. Family-based reminder aur WhatsApp reminder ki sifarish ki gayi.
  Source: https://www.ispor.org/heor-resources/presentations-database/presentation-cti/ispor-europe-2026/poster-session-5-4/value-relevant-determinants-of-medication-adherence-in-cardiac-patients-across-public-and-private-hospitals-in-northwest-pakistan
- Bahir rehne walay beta/beti ko roz ki khabar nahi milti: dawai li ya nahi, bill ada hua ya nahi.
- Bill (bijli, gas, fees) ki aakhri tareekh nikal jati hai, late fee lagti hai.

## 3. User kon hai

1. **Buzurg khud** (60+): kam parha likha ho sakta hai, nazar kamzor, smartphone naya seekha hua.
2. **Ghar wala caregiver** (beti/bahu/beta): dawai likhta hai, roz check karta hai.
3. **Bahir rehne wala beta/beti**: WhatsApp report se sukoon leta hai.

Design ka asool: **Buzurg bina seekhe chala sake to design pass hai.**

## 4. Goals / Non-goals

Goals (v1):
- Dawai add karna 30 second se kam mein, 4 fields se zyada nahi.
- Aaj ki dawai ek nazar mein: le li / miss / abhi ka waqt / baad mein.
- Ek tap "Dawai le li", awaaz mein Urdu reminder.
- Bill reminder tareekh + raqam ke saath, late warning saaf.
- WhatsApp report ek tap mein.
- Offline chale, home screen par lag sake (PWA).

Non-goals (v1 mein NAHI):
- Doctor/pharmacy se rabta, dawai ki salah (medical advice bilkul nahi).
- Doosre phone par khud-ba-khud alert (v2, Firebase ke saath, ijazat ke saath).
- Login/account, paisay, ads, tracking.
- Chhup kar location tracking — kabhi nahi.

## 5. Features detail

### 5.1 Header
- Logo circle (گ), naam "Ghar Khayal", tagline "Dawai aur bill, waqt par yaad".
- Aaj ki tareekh Urdu mein pill shape mein.
- Rang: gehra sabz (#0d3d26 se #17603c gradient), safed text. Natural, AI-generated look nahi.

### 5.2 Aaj ka hisaab (stats)
- 3 bare number: Aaj ki dawai / Le li / Bill baqi.
- Neeche progress bar: kitni dawai le li (masalan 1/3 = 33%).
- Number count-up animation se aayen (0 se asal number tak, 600ms).

### 5.3 Dawai list
- Har dawai card: bara waqt (30px), naam (22px bold), kis ke liye + note, status tag rang ke saath:
  - Le li ✓ = sabz
  - Miss ho gayi = laal (waqt se 30 minute zyada guzar jaye)
  - Abhi ka waqt = peela, halki pulse animation (30 minute ke andar)
  - Baad mein = ret (sand) rang
- Buttons: "Dawai le li" (sabz, bara), "Awaaz sunayein", "Hatayein" (chhota, halka).
- "Dawai le li" dabane par: card sabz ho jaye, chhota sa toast "Shabash! Dawai le li ✓" neeche se slide-in.
- **Search**: upar search box "Dawai dhoondein..." — naam ya shakhs likhne se list filter ho.
  Buzurg ke liye bara font, saaf placeholder.

### 5.4 Nayi dawai form
- Fields: Dawai ka naam (lazmi), Kis ke liye, Waqt (time picker, default 08:00), Note.
- Bara sabz button "Dawai save karein". Save par toast + list mein nayi card slide-in animation.

### 5.5 Bill reminder
- Card: naam, tareekh, "X din baqi / Aaj aakhri din / X din late", raqam Rs. mein.
- 3 din ya kam baqi = peela, late = laal.
- "Ada kar diya" button, phir "Ada ho gaya ✓".

### 5.6 Ghar walon ko khabar
- WhatsApp button (sabz #128c4b): report text tayyar karke wa.me par khole.
  Report masalan:
  ```
  Ghar Khayal report — 2026-12-23
  08:00 Abbu ki BP ki goli: le li
  13:00 Ammi ki Sugar ki goli: abhi baqi hai
  Bijli ka bill ki aakhri tareekh qareeb hai (2026-12-25)
  ```
- "Awaaz mein sunayein": poori report Urdu awaaz (speechSynthesis, ur-PK, rate 0.9).
- "Reminder on karein": browser notification ijazat; app khula ho to waqt par notification.

### 5.7 Demo data
- Pehli dafa khulne par demo dawaiyan/bill nazar aayen taake app samajh aaye.
- Saaf likha ho "Ye demo data hai" + "Demo saaf karein" button. Demo ko asal kabhi na samjha jaye.

### 5.8 Safety / honesty
- Neeche saaf note: "Ye app doctor ki jagah nahi. Dawai hamesha doctor ke mashware se lein."
- "Saara data sirf isi phone mein rehta hai, koi login nahi, koi data bahir nahi jata."
- Koi fake stats, fake testimonial, fake user count nahi.

## 6. UI/UX rules

- Mobile-first, max width 640px, ek column. 360px screen par bhi sab saaf.
- Font size kam se kam 17px, aam text 19px, heading 25-38px.
- Har button kam se kam 54-60px uncha (buzurg ki ungli ke liye).
- Rang natural: cream background #faf6ec, safed card, gehra sabz, ret #f1e7d0.
  Gradient/glow/fake shine nahi (sirf header ka halka sabz gradient theek hai).
- Contrast: text WCAG AA pass. Status sirf rang se nahi, lafz se bhi ("Miss ho gayi" likha ho).
- Roman Urdu har jagah. English sirf jahan lazmi (WhatsApp, demo).
- Ek screen par ek hi main kaam. Menu/hamburger nahi.

## 7. Animation detail

- Page load: header fade-in, cards ek ek karke neeche se slide-up (stagger 80ms, duration 450ms, ease-out).
- Stats number count-up 600ms.
- Progress bar width transition 600ms ease.
- "Abhi ka waqt" wali dose card par halki pulse (box-shadow, 1.6s, sirf due status par).
- Button dabane par scale 0.97 (120ms) — dabne ka ehsaas.
- Toast: neeche center se slide-up + fade, 2.4 second baad khud gayab.
- Nayi card add ho to slide-in + halka sabz flash.
- **prefers-reduced-motion** ho to saari animation band (buzurg/chakkar walay mareez ke liye lazmi).
- Animation kabhi kaam roke nahi: 500ms se zyada koi animation nahi, sirf pulse loop hai.

## 8. Tech plan

### v1 (abhi, ban chuka)
- Plain HTML/CSS/JavaScript, ek hi `index.html` (preview mein CSS/JS load na honay wala masla dobara na ho).
- Data `localStorage` (key: ghar-khayal-v1). Koi server, koi API key, koi kharcha nahi.
- PWA: manifest + service worker, offline, home screen install.
- Tests: Node test runner, core logic (doseStatus, billStatus, report) — 8/8 pass lazmi.

### Stitch → AI Studio workflow (agla step)
Google ka apna codelab yahi tareeqa batata hai:
https://codelabs.developers.google.com/building-ai-apps-google-ecosystem
1. Google Stitch mein `stitch-prompt.txt` wala prompt paste karo (App design, mobile).
2. Screen pasand aaye to Export → Google AI Studio.
3. AI Studio mein `ai-studio-prompt.txt` wala prompt + ye PRD do, Build dabao.
4. Code download karke check karo: koi API key browser mein na ho, login/OTP na ho (OTP paid hai).
5. Test karke GitHub PR mein daalo, merge sirf Syed Eman ki ijazat se.

Note: Stitch/AI Studio ka code hamesha khud parho. "Totally free" wala dawa har jagah sach nahi —
Firebase phone OTP paid Blaze plan mangta hai, is liye v1/v2 mein OTP nahi.

### v2 (baad mein, validation ke baad)
- Family alert: Firebase (free tier) + ijazat wala share. Har banday ki saaf ijazat, pause button.
- Band app mein pakka alarm: native app ya web push (ijazat ke saath).
- Play Store: developer account $25 ek dafa, 12 testers 14 din closed test. Apple $99/saal abhi nahi.

## 9. Validation plan (banane se aage barhne se pehle)

1. 20 gharon se baat: "Sab se bari tension kis cheez ki hai — dawai miss, bill late, ya beta kahan hai?"
2. Jo problem 10 se zyada ghar bolen, wahi hissa behtar karo.
3. 5 buzurgon ko bina samjhaye app do: "Dawai le li wala button dabayein" — 4/5 kar lein to UI pass.
4. Pehle 100 asal users, phir subscription ka socho. Pehle paisa nahi lagana.

## 10. Promotion plan

- Roz ek choti video: asal ghar ki problem se hook pehle 2 second mein
  ("Ammi ne dawai do dafa le li, kisi ko pata hi nahi chala"), phir app screen recording mein hal,
  phir trustable background voice + Emanflow Digital logo.
- Characters problem act karein, hal par background voice. Demo data ho to saaf batao.
- Caption Roman Urdu, 1-2 lines, emoji nahi. Ek CTA: WhatsApp par "GHAR" bhejein.
- Competitor se seekho, copy nahi. Natural Pakistani ghar, AI-generated look nahi.

## 11. Risks

- Medical salah ka ghalat istemal → har jagah disclaimer, dawai ki salah kabhi nahi.
- Privacy → v1 mein data phone se bahir jata hi nahi. v2 mein ijazat + pause lazmi.
- Buzurg notification band kar dein → WhatsApp report wala rasta hamesha rakho.
- AI Studio code mein chhupa kharcha/API key → code parh kar, test karke hi aage.

## 12. Success ka matlab

- 20 gharon mein se 10+ kahein "ye chahiye".
- 5 buzurgon mein se 4 bina madad button daba lein.
- Ek bhi ghar roz WhatsApp report bhejne lage = asal kamyabi ki pehli nishani.

---

Banaya gaya: Emanflow Digital (CodeWithSyed786), Jhelum, Pakistan.
