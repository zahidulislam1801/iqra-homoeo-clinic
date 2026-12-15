# IQRA Homoeo Clinic

হোমিওপ্যাথি রেফারেন্স ও ক্লিনিক টুলকিট — ওয়েবসাইট (ইনস্টল-যোগ্য, অফলাইনে চলে) + Android অ্যাপ।
Homoeopathy reference and practitioner's clinic toolkit — website (installable, works offline) + Android app.

> **শিক্ষামূলক।** অ্যাপ রোগ নির্ণয় বা প্রেসক্রিপশন দেয় না; ওষুধ বাছাই চিকিৎসকের দায়িত্ব। গুরুতর/দীর্ঘস্থায়ী সমস্যায় যোগ্য চিকিৎসকের পরামর্শ নিন।
> *Educational only. It never diagnoses or prescribes; the practitioner decides.*

## ডেটা কোথায় থাকে
রোগীর তথ্য শুধু ব্যবহারকারীর ফোন/কম্পিউটারের ব্রাউজারে (বা অ্যাপের ভেতরে) থাকে — কোনো সার্ভারে যায় না। নিয়মিত ব্যাকআপ নিন: **মেনু → ব্যাকআপ ও রিস্টোর**।
ওয়েব সংস্করণ, ইনস্টল-করা সংস্করণ ও Android অ্যাপের ডেটা আলাদা — একটা থেকে আরেকটায় নিতে ব্যাকআপ-ফাইল লাগে।

## রেপোর ফাইল
| পথ | কাজ |
|---|---|
| `index.html` | পুরো অ্যাপ (ডেটা ভেতরেই) |
| `photos-large.json` | বড় ওষুধ-ছবি (ট্যাপ করলে লোড হয়) |
| `sw.js`, `pwa.js`, `manifest.webmanifest` | ইনস্টল, অফলাইন, নতুন-সংস্করণের বার্তা |
| `icon.svg`, `icon-*.png`, `apple-touch-icon.png`, `favicon.png` | লোগো/আইকন (বাল্ব + স্টেথোস্কোপ) |
| `_headers`, `robots.txt` | Cloudflare Pages-এর ক্যাশ/নিরাপত্তা নিয়ম; সার্চ-ইঞ্জিন সূচিবদ্ধ করবে না |
| `.github/workflows/build-apk.yml` | Android APK ক্লাউডে বানায় (Actions ট্যাব → Run workflow) |
| `apk/` | Android-র জন্য Capacitor কনফিগ |
| `docs/GUIDE_BN.md` | ধাপে ধাপে গাইড |
| `.gitignore` | বিল্ডের অস্থায়ী ফাইল বাদ |

## ওয়েবসাইট প্রকাশ (Cloudflare Pages)
Framework preset: None · Build command: ফাঁকা · Build output directory: `/`

## Android অ্যাপ
GitHub → **Actions → Build Android APK → Run workflow**। শেষ হলে **Releases** পাতা থেকে `IQRA-Homoeo-Clinic.apk` নামান।

## আপডেট
ফাইলগুলো **একসাথে** বদলে commit করুন — Cloudflare নিজে নতুন সংস্করণ চালু করে; অ্যাপে “আপডেট করুন” বার আসে।

## স্বত্ব
লাইসেন্স এখনো ঠিক করা হয়নি — ডিফল্টভাবে সর্বস্বত্ব সংরক্ষিত। বইয়ের উপাদানের (Boericke, Kent ইত্যাদি) উৎসের শর্ত নিজে যাচাই করুন।
