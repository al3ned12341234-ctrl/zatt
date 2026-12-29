ZATT — الموقع
=============

موقع ثابت بالكامل: ارفعي محتويات الفولدر زي ما هي في جذر الريبو، وخلاص. مفيش سيرفر ومفيش بناء ولا أي حاجة تتشغّل. افتحي index.html في أي متصفح وبيشتغل من غير إنترنت، لأن الخطوط كلها جوه assets/fonts.

ملفات الجذر
-----------
  index.html              الرئيسية
  collection.html         المجموعة (كل قطعة في الرايل ليها مقاس وزرار إضافة)
  product-brown.html      هودي سندريلا بني
  product-black.html      هودي سندريلا أسود
  product-burgundy.html   هودي سندريلا البرجندي
  bag.html                الحقيبة
  README.txt              الملف ده
  .nojekyll               بيخلّي GitHub Pages يخدّم الملفات زي ما هي من غير معالجة

assets/
  style.css               كل التنسيق
  app.js                  السلة، الإضافة من الرايل، سحب الصور، قلب القطعة للضهر، لوحة الحقيبة، الانتقال بين الصفحات، حركة الموديلات
  fonts/fonts.css         تعريفات الخطوط
  fonts/cairo-arabic.woff2, cairo-latin.woff2, cairo-latin-ext.woff2
  fonts/amiri-400-arabic.woff2, amiri-400-latin.woff2, amiri-400-latin-ext.woff2
  fonts/amiri-700-arabic.woff2, amiri-700-latin.woff2, amiri-700-latin-ext.woff2
  fonts/ibm-plex-mono-400-*.woff2  (ستة ملفات: cyrillic, cyrillic-ext, latin, latin-ext, symbols2, vietnamese)
  fonts/ibm-plex-mono-500-*.woff2  (نفس الستة)

images/ — كل صور الموقع، مفيش صورة برّا الفولدر ده
--------------------------------------------------
  hoodie-brown.webp              القطعة البنية
  hoodie-black.webp              القطعة السودة
  hoodie-burgundy.webp           القطعة البرجندي
  hoodie-brown-back.webp         القطعة البنية من الضهر
  hoodie-black-back.webp         القطعة السودة من الضهر
  hoodie-burgundy-back.webp      القطعة البرجندي من الضهر
  detail-brown-collar.webp       الرقبة المبطّنة
  detail-brown-shoulder.webp     خط الكتف المسدول
  detail-black-pocket.webp       الجيب على الجنب
  detail-black-hem.webp          الحرف السفلي
  detail-burgundy-cuff.webp      الكم والحرف
  paper-bag.webp                 شنطة الورق
  logo.png                       أيقونة الموقع

  صور الموديلات: model-<اللون>-<حجاب|نقاب>-<الطول>-<لون الجيبة>.webp
    model-brown-hijab-160-olive.webp
    model-brown-hijab-165-cream.webp
    model-brown-hijab-170-charcoal.webp
    model-brown-niqab-160-black.webp
    model-brown-niqab-165-camel.webp
    model-black-hijab-160-ivory.webp
    model-black-hijab-165-black.webp
    model-black-hijab-165-camel.webp
    model-black-niqab-160-stone.webp
    model-black-niqab-170-charcoal.webp
    model-burgundy-hijab-160-ivory.webp
    model-burgundy-hijab-165-black.webp
    model-burgundy-hijab-170-camel.webp
    model-burgundy-niqab-160-chocolate.webp
    model-burgundy-niqab-165-plum.webp

  مثال: model-brown-hijab-165-cream.webp معناها القطعة بني، موديل بحجاب، طولها ١٦٥ سم، لابسة جيبة كريمي.

  صورة تانية لكل موديل بنفس الاسم بس بآخر -walk، ودي اللي بتخلي الموديل تمشي في الرايل:
    model-brown-hijab-165-cream-walk.webp
    model-brown-hijab-170-charcoal-walk.webp
    model-brown-niqab-160-black-walk.webp
    model-brown-niqab-165-camel-walk.webp
    model-brown-hijab-160-olive-walk.webp
    model-black-hijab-160-ivory-walk.webp
    model-black-hijab-165-black-walk.webp
    model-black-hijab-165-camel-walk.webp
    model-black-niqab-160-stone-walk.webp
    model-black-niqab-170-charcoal-walk.webp
    model-burgundy-hijab-160-ivory-walk.webp
    model-burgundy-hijab-165-black-walk.webp
    model-burgundy-hijab-170-camel-walk.webp
    model-burgundy-niqab-160-chocolate-walk.webp
    model-burgundy-niqab-165-plum-walk.webp
  لو مسحتي ملف -walk الصورة الثابتة بتفضل زي ما هي، ومفيش أي حاجة بتتكسر.

عايزة تبدلي صورة بإيدك؟ حطي الصورة الجديدة في فولدر images بنفس الاسم بالظبط.

الرايل (الصف اللي بيتسحب)
-------------------------
الصفوف بتتسحب بالسحب العادي على الموبايل من غير أي جافاسكريبت: المتصفح هو اللي بيحرّكها. الجافاسكريبت بس بيضيف الإحساس (الاندفاع والتثبيت على أقرب قطعة). لو app.js مش اشتغل لأي سبب، السحب لسه شغال، والصفحة لسه بتتسحب فوق وتحت عادي.

رقم النسخة (cache)
------------------
كل لينك للصور والملفات في آخر اسمه رقم نسخة، شكله كده: style.css?v=a02ac369. ده بيخلّي المتصفح ما يستخدمش نسخة قديمة مخزّنة عند الزوار.

  لو غيّرتي صورة أو ملف بإيدك من غير build، غيّري الرقم اللي بعد ?v= لأي رقم جديد في نفس الملف (مثلًا ?v=2). أي رقم مختلف بيكفي.
  لو بتعملي build بـ build.py، الرقم بيتغيّر لوحده لما أي ملف يتغيّر، وبيفضل زي ما هو لو مفيش تغيير.

كل الأسماء بحروف صغيرة إنجليزي ومن غير مسافات، عشان تشتغل على أي استضافة حساسة لحالة الحروف.

بيانات ثابتة
------------
  المقاسات: L من ٥٠ إلى ٦٥ كجم · XL من ٦٥ إلى ٩٠ كجم
  السعر: ٦٠٠ ج.م للقطعة
  الطلب: واتساب 01024642637 · إنستجرام @zatt.brand
  الخامة: ميلتون قطن ١٠٠٪، رقبة عالية مبطّنة، أكتاف مسدولة، جيبان على الجناب
  الموديلات: صور مولّدة بالذكاء الاصطناعي، أطوال ١٦٠ و١٦٥ و١٧٠ سم على نفس المقياس، خمسة لكل لون.
