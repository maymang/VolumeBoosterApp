# VolumeBoosterApp (SwiftUI + WKWebView)

تطبيق SwiftUI يضم واجهة `index.html` (مُضخّم الصوت حتى 400% + EQ + Limiter) محلياً بالكامل بدون إنترنت، ويعمل على **iPad** و **iPhone**.

## الملفات
- `VolumeBoosterApp.swift` — نقطة بداية التطبيق
- `ContentView.swift` — `WKWebView` يعرض `index.html` محلياً مع دعم تشغيل الصوت/الفيديو داخل الصفحة
- `index.html` — انسخها من `../volume-booster/index.html` إلى مجلد الـ Resources في المشروع

## التشغيل والتثبيت
- **من Swift Playground على الايباد:** أنشئ مشروع App جديد، ضيف الكود في `ContentView.swift` و`VolumeBoosterApp.swift`، وضع ملف `index.html` داخل موارد المشروع (Resources).
- **من Xcode على macOS:** أنشئ مشروع iOS App (SwiftUI)، اسحب الملفات الثلاثة إلى المشروع (مع تفعيل `Copy items if needed` لـ `index.html`)، ثم اعمل Run على الايباد أو الآيفون.
