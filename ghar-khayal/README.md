# Ghar Khayal — Dawai aur Bill Reminder

Buzurgon ke liye asaan reminder app. Bare button, Roman Urdu, awaaz wala reminder, aur aaj ki report WhatsApp par ghar walon ko bhejne ka option. Koi login nahi, saara data sirf apne phone mein rehta hai.

## Problem

Pakistan mein buzurg aksar dawai bhool jate hain ya do dafa le lete hain, kyunke ghar mein kisi ko pakka nahi pata hota ke dawai li gayi ya nahi. Bahir rehne walay beta/beti ko bhi khabar nahi milti. Bill ki aakhri tareekh bhi aksar nikal jati hai.

## Kya karta hai

- Dawai likhein: naam, kis ke liye, waqt, note (khana se pehle/baad)
- Aaj ki list: le li / miss ho gayi / abhi ka waqt / baad mein — rang se saaf nazar
- Ek tap "Dawai le li", awaaz mein Urdu reminder sunayein
- Bill reminder: aakhri tareekh, raqam, late ya qareeb ho to saaf warning
- WhatsApp report: aaj ki dawai ki khabar ghar walon ko ek tap mein
- Offline chalta hai (PWA), phone ki home screen par lag sakta hai

## Kaise chalayein

Koi install nahi chahiye. `index.html` browser mein kholein, ya kisi free static hosting (GitHub Pages / Vercel) par daal dein.

Test chalane ke liye:

```bash
node --test tests/app.test.js
```

## Tech

Plain HTML, CSS, JavaScript. Koi framework nahi, koi API key nahi, koi server nahi. Data `localStorage` mein save hota hai.

## Honest status

Ye pehla working version (v1) hai, khud test kiya gaya hai. Abhi ye nahi hai:

- Doosre phone par khud-ba-khud alert (us ke liye server/Firebase chahiye hoga)
- Band app mein pakka alarm (browser notification sirf app khula ho to kaam karta hai)
- Doctor ya pharmacy se koi rabta

Ye app doctor ki jagah nahi. Dawai hamesha doctor ke mashware se lein.

## Agla plan

1. 20 gharon se poochna: sab se bari tension dawai hai ya bill?
2. Jo jawab zyada aaye, wahi hissa aur behtar karna
3. Phir family alert wala version sochna, privacy ke saath

Banaya gaya: Emanflow Digital (CodeWithSyed786), Jhelum, Pakistan.
