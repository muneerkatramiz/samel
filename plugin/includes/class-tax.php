<?php
if (!defined('ABSPATH')) exit;

/**
 * أقسام صامل + الأقسام الفرعية + حقول الفلاتر + بيانات العرض التجريبي.
 *
 * لكل قسم:
 *   n = الاسم، i = مفتاح الأيقونة، s = الأقسام الفرعية (مفتاح => اسم)، f = حقول التفاصيل/الفلاتر.
 * حقل الفلتر:
 *   t = 's' قائمة اختيار (o = الخيارات) أو 'n' رقم بمدى من/إلى (u = الوحدة)
 *   on = (اختياري) يظهر الحقل فقط لهذه الأقسام الفرعية
 */
final class Samel_Tax {

    private static function sel($k, $n, $o, $on = null) {
        $f = array('k' => $k, 'n' => $n, 't' => 's', 'o' => $o);
        if ($on) $f['on'] = $on;
        return $f;
    }

    private static function num($k, $n, $u = '', $on = null) {
        $f = array('k' => $k, 'n' => $n, 't' => 'n', 'u' => $u);
        if ($on) $f['on'] = $on;
        return $f;
    }

    // مفاتيح قديمة (قبل 2.3) => (القسم الجديد، القسم الفرعي)
    static function alias() {
        return array(
            'realestate' => array('realestate_sale', 'apartment'),
            'bikes'      => array('sports', 'bikes'),
            'furniture'  => array('home', 'living'),
            'clothes'    => array('fashion', 'accessories'),
        );
    }

    static function tree() {
        static $t = null;
        if ($t !== null) return $t;
        $yrs = array();
        $t = array(
            'commercial' => array('n' => 'إعلانات تجارية', 'i' => 'commercial', 's' => array(
                'offer' => 'عروض وتخفيضات', 'brand' => 'إعلانات شركات', 'launch' => 'افتتاحات جديدة', 'coupon' => 'كوبونات وخصومات', 'promo' => 'ترويج وتسويق',
            ), 'f' => array()),
            'stores' => array('n' => 'المتاجر', 'i' => 'stores', 's' => array(
                'fashion' => 'متاجر ملابس وأزياء', 'electronics' => 'متاجر إلكترونيات', 'food' => 'مطاعم وكافيهات', 'grocery' => 'تموين وبقالة',
                'cars' => 'معارض سيارات', 'estate' => 'مكاتب عقار', 'online' => 'متاجر أونلاين',
            ), 'f' => array()),
            'cars' => array('n' => 'سيارات ومركبات', 'i' => 'cars', 's' => array(
                'for_sale' => 'سيارات للبيع', 'rent' => 'سيارات للإيجار', 'trucks' => 'الحافلات والشاحنات والمقطورات',
                'parts' => 'قطع غيار المركبات', 'acc' => 'إكسسوارات المركبات', 'tires' => 'إطارات ورنجات', 'services' => 'خدمات السيارات',
                'moto' => 'دراجات نارية ومستلزمات',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('تويوتا', 'نيسان', 'لكزس', 'مرسيدس', 'BMW', 'شيفروليه', 'فورد', 'جيب', 'هيونداي', 'كيا', 'أخرى'), array('for_sale', 'rent')),
                self::num('year', 'سنة الصنع', '', array('for_sale', 'rent')),
                self::num('km', 'الممشى', 'كم', array('for_sale')),
                self::sel('body', 'نوع الهيكل', array('سيدان', 'دفع رباعي', 'كوبيه', 'بيك أب', 'فان', 'هاتشباك'), array('for_sale', 'rent')),
                self::sel('fuel', 'نوع الوقود', array('بنزين', 'ديزل', 'هايبرد', 'كهرباء'), array('for_sale', 'rent')),
                self::sel('gear', 'ناقل الحركة', array('أوتوماتيك', 'عادي'), array('for_sale', 'rent')),
            )),
            'motorcycles' => array('n' => 'دراجات نارية', 'i' => 'motorcycles', 's' => array(
                'sport' => 'سبورت', 'cruiser' => 'كروزر وكلاسيك', 'adventure' => 'رحلات ومغامرات', 'scooter' => 'سكوتر',
                'offroad' => 'صحراوية وكروس', 'parts' => 'قطع وإكسسوارات', 'gear' => 'خوذ وملابس حماية',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('ياماها', 'هوندا', 'كاواساكي', 'سوزوكي', 'هارلي ديفيدسون', 'BMW', 'تراينمف', 'دوكاتي', 'أخرى'), array('sport', 'cruiser', 'adventure', 'scooter', 'offroad')),
                self::num('year', 'سنة الصنع', '', array('sport', 'cruiser', 'adventure', 'scooter', 'offroad')),
                self::num('cc', 'سعة المحرك', 'cc', array('sport', 'cruiser', 'adventure', 'scooter', 'offroad')),
            )),
            'realestate_sale' => array('n' => 'عقارات للبيع', 'i' => 'realestate', 's' => array(
                'apartment' => 'شقق', 'house' => 'بيوت وفلل', 'land' => 'أراضي', 'building' => 'عمارات',
                'commercial' => 'محلات ومكاتب', 'chalet' => 'شاليهات ومزارع',
            ), 'f' => array(
                self::sel('rooms', 'غرف النوم', array('1', '2', '3', '4', '5+'), array('apartment', 'house', 'building')),
                self::num('area', 'المساحة', 'م²'),
            )),
            'realestate_rent' => array('n' => 'عقارات للإيجار', 'i' => 'rent', 's' => array(
                'apartment' => 'شقق', 'floor' => 'أدوار', 'house' => 'بيوت وفلل', 'commercial' => 'محلات ومكاتب',
                'chalet' => 'شاليهات ومزارع', 'rooms' => 'غرف وسكن مشترك',
            ), 'f' => array(
                self::sel('rooms', 'غرف النوم', array('1', '2', '3', '4', '5+'), array('apartment', 'floor', 'house')),
                self::sel('furnished', 'الفرش', array('مفروش', 'غير مفروش')),
                self::sel('period', 'مدة الإيجار', array('يومي', 'شهري', 'سنوي')),
                self::num('area', 'المساحة', 'م²'),
            )),
            'jobs' => array('n' => 'وظائف شاغرة', 'i' => 'jobs', 's' => array(
                'admin' => 'إدارة ومحاسبة', 'sales' => 'مبيعات وتسويق', 'it' => 'تقنية المعلومات', 'eng' => 'هندسة وإنشاءات',
                'health' => 'طب وتمريض', 'edu' => 'تعليم', 'drivers' => 'سائقين وتوصيل', 'labor' => 'عمالة وحرف',
                'hospitality' => 'ضيافة ومطاعم', 'domestic' => 'عمالة منزلية',
            ), 'f' => array(
                self::sel('jtype', 'نوع الدوام', array('دوام كامل', 'دوام جزئي', 'عن بعد', 'عقد مؤقت')),
                self::num('salary', 'الراتب', 'KD'),
            )),
            'services' => array('n' => 'الخدمات', 'i' => 'services', 's' => array(
                'home' => 'صيانة منزلية', 'clean' => 'تنظيف', 'moving' => 'نقل وعفش', 'cars' => 'خدمات سيارات', 'design' => 'تصميم وتسويق',
                'legal' => 'قانونية ومحاسبة', 'events' => 'مناسبات وتصوير', 'delivery' => 'توصيل', 'repair' => 'صيانة أجهزة',
            ), 'f' => array(
                self::sel('pricing', 'طريقة التسعير', array('بالساعة', 'بالمشروع', 'شهري')),
            )),
            'mobiles' => array('n' => 'موبايل وتابلت', 'i' => 'mobile', 's' => array(
                'phones' => 'هواتف ذكية', 'tablets' => 'تابلت', 'smartwatch' => 'ساعات ذكية', 'acc' => 'إكسسوارات وشواحن',
                'parts' => 'قطع وصيانة', 'numbers' => 'أرقام مميزة',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('آبل', 'سامسونج', 'هواوي', 'شاومي', 'أوبو', 'جوجل', 'أخرى'), array('phones', 'tablets', 'smartwatch')),
                self::sel('storage', 'السعة', array('64GB', '128GB', '256GB', '512GB', '1TB'), array('phones', 'tablets')),
            )),
            'computers' => array('n' => 'لابتوب وكمبيوتر', 'i' => 'laptop', 's' => array(
                'laptops' => 'لابتوب', 'desktop' => 'كمبيوتر مكتبي', 'monitors' => 'شاشات', 'parts' => 'قطع وملحقات',
                'printers' => 'طابعات وشبكات', 'software' => 'برامج وتراخيص',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('آبل', 'ديل', 'HP', 'لينوفو', 'ASUS', 'مايكروسوفت', 'أخرى'), array('laptops', 'desktop')),
                self::sel('ram', 'الذاكرة RAM', array('4GB', '8GB', '16GB', '32GB+'), array('laptops', 'desktop')),
            )),
            'gaming' => array('n' => 'ألعاب وألعاب الفيديو', 'i' => 'gamepad', 's' => array(
                'consoles' => 'أجهزة ألعاب', 'games' => 'ألعاب', 'acc' => 'يدّات وإكسسوارات', 'pcgaming' => 'ألعاب الكمبيوتر', 'cards' => 'بطاقات وحسابات',
            ), 'f' => array(
                self::sel('platform', 'المنصة', array('PlayStation', 'Xbox', 'Nintendo', 'PC')),
            )),
            'sports' => array('n' => 'معدات رياضية ولياقة', 'i' => 'sports', 's' => array(
                'bikes' => 'دراجات هوائية', 'gym' => 'أجهزة رياضية', 'weights' => 'أوزان وتمارين', 'camping' => 'تخييم وبرّ',
                'fishing' => 'صيد وبحر', 'team' => 'رياضات جماعية', 'scooters' => 'سكوترات وتزلج',
            ), 'f' => array(
                self::sel('bktype', 'نوع الدراجة', array('جبلية', 'طريق', 'أطفال', 'كهربائية', 'BMX'), array('bikes')),
            )),
            'electronics' => array('n' => 'إلكترونيات', 'i' => 'electronics', 's' => array(
                'tv' => 'تلفزيونات وشاشات', 'audio' => 'سماعات وصوتيات', 'camera' => 'كاميرات وتصوير', 'security' => 'كاميرات مراقبة',
                'drones' => 'درونز', 'acc' => 'ملحقات وكابلات',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('سامسونج', 'LG', 'سوني', 'آبل', 'كانون', 'JBL', 'أخرى')),
            )),
            'appliances' => array('n' => 'أجهزة منزلية', 'i' => 'appliances', 's' => array(
                'fridge' => 'ثلاجات وفريزرات', 'wash' => 'غسالات ونشافات', 'ac' => 'مكيفات', 'kitchen' => 'أجهزة مطبخ',
                'clean' => 'مكانس وتنظيف', 'small' => 'أجهزة صغيرة',
            ), 'f' => array(
                self::sel('brand', 'الماركة', array('LG', 'سامسونج', 'بوش', 'هيتاشي', 'ديسون', 'أخرى')),
            )),
            'home' => array('n' => 'منزل وحديقة', 'i' => 'furniture', 's' => array(
                'living' => 'كنب وصالات', 'bedroom' => 'غرف نوم', 'dining' => 'طاولات سفرة', 'office' => 'مكاتب وكراسي',
                'decor' => 'ديكور وإضاءة', 'garden' => 'حديقة وأثاث خارجي', 'kitchenware' => 'أدوات منزلية ومطبخ', 'tools' => 'عدد وأدوات',
            ), 'f' => array()),
            'fashion' => array('n' => 'موضة وأطفال', 'i' => 'clothes', 's' => array(
                'men' => 'ملابس رجالية', 'women' => 'ملابس نسائية', 'kids' => 'ملابس أطفال', 'shoes' => 'أحذية', 'bags' => 'حقائب',
                'accessories' => 'ساعات وإكسسوارات', 'baby' => 'مستلزمات أطفال وألعاب',
            ), 'f' => array(
                self::sel('size', 'المقاس', array('XS', 'S', 'M', 'L', 'XL', 'XXL', 'أطفال'), array('men', 'women', 'kids', 'shoes')),
            )),
            'pets' => array('n' => 'حيوانات وإكسسوارات', 'i' => 'paw', 's' => array(
                'cats' => 'قطط', 'dogs' => 'كلاب', 'birds' => 'طيور', 'fish' => 'أسماك وأحواض', 'farm' => 'خيل وإبل ومواشي', 'acc' => 'مستلزمات وإكسسوارات',
            ), 'f' => array(
                self::sel('gender', 'الجنس', array('ذكر', 'أنثى'), array('cats', 'dogs', 'birds', 'farm')),
            )),
            'entertainment' => array('n' => 'ترفيه وكتب ومقتنيات', 'i' => 'book', 's' => array(
                'books' => 'كتب ومجلات', 'antiques' => 'مقتنيات وتحف', 'music' => 'آلات موسيقية', 'art' => 'لوحات وفن',
                'coins' => 'عملات وطوابع', 'tickets' => 'تذاكر وترفيه', 'hobby' => 'ألعاب لوحية وهوايات',
            ), 'f' => array()),
            'food' => array('n' => 'طعام وغذاء', 'i' => 'food', 's' => array(
                'homemade' => 'أكل بيت', 'sweets' => 'حلويات وكيك', 'coffee' => 'قهوة وشاي', 'fresh' => 'خضار وفواكه',
                'honey' => 'عسل وتمور', 'catering' => 'ولائم وتموين',
            ), 'f' => array()),
            'beauty' => array('n' => 'جمال وصحة', 'i' => 'beauty', 's' => array(
                'perfume' => 'عطور وبخور', 'makeup' => 'مكياج', 'skin' => 'عناية بالبشرة', 'hair' => 'عناية بالشعر',
                'health' => 'صحة ومكملات', 'devices' => 'أجهزة صحية', 'salon' => 'صالونات وخدمات تجميل',
            ), 'f' => array(
                self::sel('for', 'الفئة', array('رجالي', 'نسائي', 'للجنسين')),
            )),
            'business' => array('n' => 'تجهيزات ومعدات الشركات', 'i' => 'business', 's' => array(
                'restaurant' => 'معدات مطاعم ومطابخ', 'shop' => 'تجهيزات محلات', 'office' => 'تجهيزات مكاتب', 'industrial' => 'معدات صناعية وثقيلة',
                'packaging' => 'تغليف وطباعة', 'medical' => 'معدات طبية', 'warehouse' => 'مستودعات ورفوف',
            ), 'f' => array()),
            'education' => array('n' => 'تدريس وتدريب', 'i' => 'edu', 's' => array(
                'tutor' => 'دروس خصوصية', 'language' => 'لغات', 'courses' => 'دورات مهنية', 'uni' => 'مواد جامعية',
                'kids' => 'أطفال ومهارات', 'arts' => 'فنون وموسيقى', 'driving' => 'تعليم قيادة',
            ), 'f' => array(
                self::sel('mode', 'طريقة التعليم', array('حضوري', 'أونلاين')),
            )),
            'jobseekers' => array('n' => 'باحثين عن عمل', 'i' => 'seeker', 's' => array(
                'admin' => 'إدارة ومحاسبة', 'sales' => 'مبيعات وتسويق', 'it' => 'تقنية المعلومات', 'eng' => 'هندسة',
                'drivers' => 'سائقين وتوصيل', 'labor' => 'عمالة وحرف', 'other' => 'تخصصات أخرى',
            ), 'f' => array(
                self::sel('jtype', 'نوع الدوام المطلوب', array('دوام كامل', 'دوام جزئي', 'عن بعد', 'عقد مؤقت')),
                self::sel('exp', 'الخبرة', array('بدون خبرة', '1-3 سنوات', '3-5 سنوات', '+5 سنوات')),
            )),
            'reviews' => array('n' => 'التقييمات والآراء', 'i' => 'star', 's' => array(
                'restaurants' => 'مطاعم وكافيهات', 'shops' => 'شركات ومتاجر', 'services' => 'خدمات', 'apps' => 'تطبيقات ومواقع', 'products' => 'منتجات',
            ), 'f' => array()),
        );
        return $t;
    }

    // مفتاح => اسم
    static function cats() {
        $o = array();
        foreach (self::tree() as $k => $v) $o[$k] = $v['n'];
        return $o;
    }

    // يتحقق من القسم الفرعي والحقول ويرجع array نظيف
    static function clean($cat, $sub, $raw) {
        $t = self::tree();
        if (!isset($t[$cat])) return array('', array());
        $sub = (is_string($sub) && isset($t[$cat]['s'][$sub])) ? $sub : '';
        $at = array();
        if (!is_array($raw)) return array($sub, $at);
        foreach ($t[$cat]['f'] as $f) {
            if (!isset($raw[$f['k']]) || is_array($raw[$f['k']])) continue;
            $v = trim((string) $raw[$f['k']]);
            if ($v === '') continue;
            if ($f['t'] === 's') { if (in_array($v, $f['o'], true)) $at[$f['k']] = $v; }
            elseif (is_numeric($v)) $at[$f['k']] = (float) $v + 0;
        }
        return array($sub, $at);
    }

    /**
     * إعلانات العرض التجريبي: قسم => قائمة [العنوان، السعر، المنطقة، الوصف، القسم الفرعي، الحقول]
     */
    static function demo() {
        $d = array(
            'cars' => array(
                array('تويوتا لاندكروزر GXR 2023', 18500, 'حولي', 'مواصفات خليجية، صيانة منتظمة، كاميرا 360، ومقصورة نظيفة.', 'for_sale', array('brand' => 'تويوتا', 'year' => 2023, 'km' => 28000, 'body' => 'دفع رباعي', 'fuel' => 'بنزين', 'gear' => 'أوتوماتيك')),
                array('مرسيدس C200 موديل 2022', 11200, 'السالمية', 'حالة ممتازة، لون فضي، شاشة كبيرة وسجل صيانة متوفر.', 'for_sale', array('brand' => 'مرسيدس', 'year' => 2022, 'km' => 41000, 'body' => 'سيدان', 'fuel' => 'بنزين', 'gear' => 'أوتوماتيك')),
                array('نيسان باترول بلاتينيوم 2021', 16800, 'الفروانية', 'فل أوبشن، داخلية جلد، استخدام عائلي ومحافظ عليه.', 'for_sale', array('brand' => 'نيسان', 'year' => 2021, 'km' => 62000, 'body' => 'دفع رباعي', 'fuel' => 'بنزين', 'gear' => 'أوتوماتيك')),
                array('لكزس ES350 موديل 2020', 9900, 'الأحمدي', 'محرك قوي وقيادة مريحة، فحص حديث.', 'for_sale', array('brand' => 'لكزس', 'year' => 2020, 'km' => 78000, 'body' => 'سيدان', 'fuel' => 'بنزين', 'gear' => 'أوتوماتيك')),
                array('جيب رانجلر روبيكون 2024', 21900, 'العاصمة', 'تجهيزات أوف رود، ضمان ساري وممشى قليل.', 'for_sale', array('brand' => 'جيب', 'year' => 2024, 'km' => 9000, 'body' => 'دفع رباعي', 'fuel' => 'بنزين', 'gear' => 'أوتوماتيك')),
                array('إطارات جديدة 4 حبات مقاس 18', 120, 'الجهراء', 'إطارات جديدة لم تُستخدم، مناسبة للسيدان والدفع الرباعي الصغير.', 'tires', array()),
            ),
            'motorcycles' => array(
                array('دراجة Yamaha MT-07 موديل 2022', 1850, 'حولي', 'دراجة رياضية بحالة ممتازة وصيانة منتظمة.', 'sport', array('brand' => 'ياماها', 'year' => 2022, 'cc' => 689)),
                array('Honda Africa Twin 2021', 3200, 'العاصمة', 'مناسبة للرحلات، إضافات حماية وشنط جانبية.', 'adventure', array('brand' => 'هوندا', 'year' => 2021, 'cc' => 1084)),
                array('Kawasaki Ninja 400', 1450, 'السالمية', 'خفيفة وسهلة القيادة، مناسبة للاستخدام اليومي.', 'sport', array('brand' => 'كاواساكي', 'year' => 2020, 'cc' => 399)),
                array('Harley-Davidson Iron 883', 2800, 'الفروانية', 'صوت مميز ومظهر كلاسيكي، بحالة جيدة.', 'cruiser', array('brand' => 'هارلي ديفيدسون', 'year' => 2019, 'cc' => 883)),
                array('Suzuki Burgman 400', 1250, 'الأحمدي', 'سكوتر مريح للمدينة مع مساحة تخزين واسعة.', 'scooter', array('brand' => 'سوزوكي', 'year' => 2021, 'cc' => 400)),
            ),
            'realestate_sale' => array(
                array('شقة راقية للبيع في السالمية', 125000, 'السالمية', 'شقة غرفتين وصالة، تشطيب حديث ومواقف خاصة.', 'apartment', array('rooms' => '2', 'area' => 120)),
                array('فيلا عائلية في صباح السالم', 385000, 'صباح السالم', 'مساحات واسعة، حديقة وموقع قريب من الخدمات.', 'house', array('rooms' => '5+', 'area' => 400)),
                array('أرض سكنية زاوية', 210000, 'المطلاع', 'موقع مميز على شارعين، مناسبة لبناء سكن خاص.', 'land', array('area' => 500)),
            ),
            'realestate_rent' => array(
                array('شقة مفروشة للإيجار الشهري', 450, 'حولي', 'غرفة وصالة، أثاث كامل وخدمات متوفرة.', 'apartment', array('rooms' => '1', 'furnished' => 'مفروش', 'period' => 'شهري', 'area' => 80)),
                array('دور مستقل مع مدخل خاص', 950, 'الفروانية', 'ثلاث غرف نوم، صالة كبيرة ومطبخ مجهز.', 'floor', array('rooms' => '3', 'furnished' => 'غير مفروش', 'period' => 'شهري', 'area' => 220)),
                array('محل تجاري على شارع رئيسي', 1200, 'الجهراء', 'واجهة زجاجية ومساحة مناسبة لأي نشاط تجاري.', 'commercial', array('furnished' => 'غير مفروش', 'period' => 'شهري', 'area' => 90)),
            ),
            'jobs' => array(
                array('مطلوب محاسب بخبرة', 450, 'العاصمة', 'شركة تجارية تطلب محاسبًا بخبرة لا تقل عن سنتين.', 'admin', array('jtype' => 'دوام كامل', 'salary' => 450)),
                array('مطلوب مندوب توصيل بسيارته', 300, 'حولي', 'دوام مرن مع عمولة على كل طلب.', 'drivers', array('jtype' => 'دوام جزئي', 'salary' => 300)),
                array('مطور واجهات ويب (عن بعد)', 700, 'الكويت', 'خبرة في React وWordPress، العمل عن بعد.', 'it', array('jtype' => 'عن بعد', 'salary' => 700)),
            ),
            'services' => array(
                array('صيانة وتركيب مكيفات', 15, 'السالمية', 'تركيب وصيانة وتعبئة غاز مع ضمان على العمل.', 'repair', array('pricing' => 'بالمشروع')),
                array('نقل عفش مع فك وتركيب', 60, 'حولي', 'فريق مدرب وسيارات مجهزة، أسعار مناسبة.', 'moving', array('pricing' => 'بالمشروع')),
                array('تنظيف منازل بالساعة', 8, 'الفروانية', 'عاملات بخبرة ومواد تنظيف حديثة.', 'clean', array('pricing' => 'بالساعة')),
            ),
            'mobiles' => array(
                array('iPhone 16 Pro Max سعة 256GB', 320, 'الكويت', 'جهاز نظيف مع العلبة والكابل، جميع الوظائف تعمل.', 'phones', array('brand' => 'آبل', 'storage' => '256GB')),
                array('Samsung Galaxy S24 Ultra', 280, 'حولي', 'حالة ممتازة مع قلم وكفر أصلي.', 'phones', array('brand' => 'سامسونج', 'storage' => '512GB')),
                array('iPad Air مع قلم', 190, 'السالمية', 'شاشة نظيفة، بطارية ممتازة.', 'tablets', array('brand' => 'آبل', 'storage' => '128GB')),
            ),
            'computers' => array(
                array('MacBook Air M3', 390, 'السالمية', 'ذاكرة 16GB، تخزين 512GB، مناسب للدراسة والعمل.', 'laptops', array('brand' => 'آبل', 'ram' => '16GB')),
                array('لابتوب Dell XPS 15', 340, 'الأحمدي', 'شاشة 4K ومعالج قوي للتصميم والمونتاج.', 'laptops', array('brand' => 'ديل', 'ram' => '32GB+')),
                array('شاشة قيمنق 27 بوصة 165Hz', 75, 'العاصمة', 'شاشة منحنية مع حامل قابل للتعديل.', 'monitors', array()),
            ),
            'gaming' => array(
                array('PlayStation 5 مع يد إضافية', 145, 'حولي', 'جهاز بحالة ممتازة مع يدين ومجموعة ألعاب.', 'consoles', array('platform' => 'PlayStation')),
                array('Xbox Series X', 130, 'الفروانية', 'نظيف مع يد وعلبة أصلية.', 'consoles', array('platform' => 'Xbox')),
                array('بطاقة ألعاب بقيمة 50 دولار', 17, 'الكويت', 'بطاقة جديدة وكود فوري.', 'cards', array('platform' => 'PlayStation')),
            ),
            'sports' => array(
                array('دراجة هوائية جبلية Trek', 95, 'حولي', 'إطار ألمنيوم ومكابح قرصية، مناسبة للمسارات.', 'bikes', array('bktype' => 'جبلية')),
                array('دراجة طريق Giant', 180, 'السالمية', 'خفيفة وسريعة، مقاس متوسط.', 'bikes', array('bktype' => 'طريق')),
                array('جهاز مشي كهربائي', 120, 'الأحمدي', 'جهاز قوي مع شاشة وبرامج تدريب.', 'gym', array()),
                array('خيمة تخييم لـ 6 أشخاص', 35, 'الجهراء', 'خيمة مقاومة للرياح مع حقيبة حمل.', 'camping', array()),
            ),
            'electronics' => array(
                array('كاميرا Sony Alpha مع عدسة', 275, 'العاصمة', 'كاميرا للتصوير الاحترافي، استخدام خفيف.', 'camera', array('brand' => 'سوني')),
                array('شاشة Samsung 65 بوصة 4K', 180, 'الأحمدي', 'شاشة سمارت بدقة 4K وصورة واضحة.', 'tv', array('brand' => 'سامسونج')),
                array('سماعة JBL بلوتوث', 25, 'حولي', 'صوت قوي وبطارية تدوم طويلًا.', 'audio', array('brand' => 'JBL')),
            ),
            'appliances' => array(
                array('ثلاجة LG بابين', 230, 'حولي', 'تبريد موفر للطاقة وسعة عائلية.', 'fridge', array('brand' => 'LG')),
                array('غسالة Samsung أوتوماتيك', 145, 'السالمية', 'سعة 9 كجم وبرامج متعددة.', 'wash', array('brand' => 'سامسونج')),
                array('مكيف سبليت 2 طن', 125, 'الفروانية', 'تبريد قوي، بحالة ممتازة.', 'ac', array('brand' => 'هيتاشي')),
                array('مكنسة Dyson لاسلكية', 110, 'الأحمدي', 'خفيفة مع ملحقات تنظيف متعددة.', 'clean', array('brand' => 'ديسون')),
            ),
            'home' => array(
                array('طقم كنب مودرن 7 مقاعد', 420, 'حولي', 'قماش سهل التنظيف، لون بيج وحالة ممتازة.', 'living', array()),
                array('غرفة نوم خشب طبيعي', 550, 'السالمية', 'سرير مزدوج وخزانة وتسريحة، تصميم أنيق.', 'bedroom', array()),
                array('طاولة طعام مع 6 كراسي', 190, 'الفروانية', 'سطح مقاوم للخدش وتصميم عصري.', 'dining', array()),
                array('جلسة خارجية للحديقة', 160, 'الأحمدي', 'أربع قطع مقاومة للعوامل الجوية.', 'garden', array()),
            ),
            'fashion' => array(
                array('حذاء رياضي Nike مقاس 42', 32, 'حولي', 'جديد، مريح للمشي والاستخدام اليومي.', 'shoes', array('size' => 'L')),
                array('جاكيت شتوي رجالي مقاس L', 18, 'الفروانية', 'حالة ممتازة وخامة دافئة.', 'men', array('size' => 'L')),
                array('فستان سهرة بتصميم راقٍ', 55, 'الأحمدي', 'مقاس M، استخدام مرة واحدة.', 'women', array('size' => 'M')),
                array('حقيبة جلدية بتصميم كلاسيكي', 65, 'السالمية', 'حالة ممتازة مع مساحة داخلية عملية.', 'bags', array()),
                array('ساعة يد كلاسيكية', 85, 'الكويت', 'تصميم أنيق مع سوار معدني.', 'accessories', array()),
            ),
            'pets' => array(
                array('قطة شيرازي للتبني', 60, 'حولي', 'عمر 4 أشهر، مطعّمة وأليفة.', 'cats', array('gender' => 'أنثى')),
                array('ببغاء كوكاتيل مع القفص', 40, 'السالمية', 'صحي ونشيط مع قفص ومستلزماته.', 'birds', array('gender' => 'ذكر')),
                array('سرير وألعاب للكلاب', 18, 'الفروانية', 'طقم جديد بمقاس متوسط.', 'acc', array()),
            ),
            'entertainment' => array(
                array('مجموعة روايات عربية', 15, 'حولي', '12 رواية بحالة جيدة.', 'books', array()),
                array('جيتار أكوستيك Yamaha', 70, 'السالمية', 'صوت ممتاز مع حقيبة وأوتار إضافية.', 'music', array()),
                array('لوحة فنية كبيرة بإطار', 90, 'العاصمة', 'لوحة أصلية مناسبة لصالة أو مكتب.', 'art', array()),
            ),
            'food' => array(
                array('كيك منزلي حسب الطلب', 12, 'حولي', 'كيك مناسبات بنكهات متعددة، الطلب قبل يوم.', 'sweets', array()),
                array('تمر سكري فاخر 5 كيلو', 20, 'الجهراء', 'تمر طازج من مزرعة، تغليف نظيف.', 'honey', array()),
                array('وجبات غداء منزلية', 3, 'الفروانية', 'أكل بيت يومي مع توصيل.', 'homemade', array()),
            ),
            'beauty' => array(
                array('عطر عود فاخر 100 مل', 45, 'الكويت', 'عود أصلي بثبات عالي، جديد بعلبته.', 'perfume', array('for' => 'للجنسين')),
                array('مجموعة عناية بالبشرة', 28, 'السالمية', 'تنظيف وترطيب وواقي شمس، جديدة.', 'skin', array('for' => 'نسائي')),
                array('جهاز قياس ضغط منزلي', 14, 'حولي', 'دقيق وسهل الاستخدام مع ذاكرة.', 'devices', array('for' => 'للجنسين')),
            ),
            'business' => array(
                array('معدات مطعم كاملة', 3500, 'الأحمدي', 'مطبخ تجاري، فرن وثلاجات ومعدات تحضير.', 'restaurant', array()),
                array('رفوف مستودعات حديدية', 240, 'الجهراء', 'رفوف قوية بأحمال عالية، عدد 10.', 'warehouse', array()),
                array('طاولات واستقبال مكتب', 300, 'العاصمة', 'تجهيزات مكتب كاملة بحالة ممتازة.', 'office', array()),
            ),
            'education' => array(
                array('دروس خصوصية رياضيات وفيزياء', 6, 'حولي', 'مدرس خبرة لجميع المراحل.', 'tutor', array('mode' => 'حضوري')),
                array('دورة لغة إنجليزية محادثة', 40, 'الكويت', 'مجموعات صغيرة ومتابعة أسبوعية.', 'language', array('mode' => 'أونلاين')),
                array('دورة تصميم جرافيك', 55, 'السالمية', 'تعلّم أدوبي فوتوشوب وإليستريتور.', 'courses', array('mode' => 'حضوري')),
            ),
            'jobseekers' => array(
                array('باحث عن عمل محاسب', 0, 'حولي', 'خبرة 4 سنوات في المحاسبة والمبيعات.', 'admin', array('jtype' => 'دوام كامل', 'exp' => '3-5 سنوات')),
                array('سائق خاص برخصة كويتية', 0, 'السالمية', 'خبرة طويلة ومواعيد مرنة.', 'drivers', array('jtype' => 'دوام كامل', 'exp' => '+5 سنوات')),
            ),
            'reviews' => array(
                array('تقييم مطعم برجر في الشويخ', 0, 'العاصمة', 'جودة ممتازة وخدمة سريعة.', 'restaurants', array()),
                array('تجربتي مع شركة توصيل', 0, 'حولي', 'التزام بالمواعيد وتغليف جيد.', 'services', array()),
            ),
            'commercial' => array(
                array('خصم 30% على جميع المنتجات', 0, 'الكويت', 'عرض نهاية الموسم لفترة محدودة.', 'offer', array()),
                array('افتتاح فرع جديد في الأفنيوز', 0, 'العاصمة', 'عروض الافتتاح لأول أسبوع.', 'launch', array()),
            ),
            'stores' => array(
                array('متجر أزياء نسائية', 0, 'حولي', 'أحدث التصاميم وتوصيل لكل المناطق.', 'fashion', array()),
                array('معرض سيارات مستعملة', 0, 'الفروانية', 'سيارات نظيفة وتقسيط متاح.', 'cars', array()),
            ),
        );
        return $d;
    }
}
