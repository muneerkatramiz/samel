<?php
if (!defined('ABSPATH')) exit;

/**
 * واجهة تطبيق صامل داخل الموقع: [samel_app]
 * الإعلانات = نوع محتوى خاص "samel_ad" (غير عام، فلا تظهر له روابط ولا أرشيف).
 */
final class Samel_App {

    static function cats() { return Samel_Tax::cats(); }

    static function init() {
        add_action('init', array(__CLASS__, 'register'));
        add_action('init', array(__CLASS__, 'serve_img'), 1);
        add_action('add_meta_boxes', array(__CLASS__, 'metabox'));
        add_action('save_post_samel_ad', array(__CLASS__, 'save_meta'), 10, 2);
        add_action('save_post_samel_ad', array(__CLASS__, 'start_auction'), 20, 2);
        add_action('admin_post_samel_ai_seed', array(__CLASS__, 'seed'));
        add_action('samel_ai_route_app', array(__CLASS__, 'route'));
        add_shortcode('samel_app', array(__CLASS__, 'shortcode'));
    }

    static function m($id, $k) { return get_post_meta($id, '_s_' . $k, true); }

    static function register() {
        register_post_type('samel_ad', array(
            'labels' => array(
                'name' => 'إعلانات صامل', 'singular_name' => 'إعلان', 'menu_name' => 'إعلانات صامل',
                'add_new' => 'إضافة إعلان', 'add_new_item' => 'إضافة إعلان جديد', 'edit_item' => 'تعديل الإعلان',
                'all_items' => 'كل الإعلانات', 'search_items' => 'بحث في الإعلانات',
            ),
            'public' => false, 'show_ui' => true, 'show_in_rest' => false, 'has_archive' => false, 'rewrite' => false,
            'menu_icon' => 'dashicons-megaphone', 'menu_position' => 57,
            'supports' => array('title', 'editor', 'thumbnail'),
        ));
    }

    /* ---------------------------- لوحة التحكم ---------------------------- */

    static function metabox() {
        add_meta_box('samel_ad_meta', 'تفاصيل الإعلان', array(__CLASS__, 'box'), 'samel_ad', 'normal', 'high');
    }

    static function box($p) {
        wp_nonce_field('samel_ad_meta', 'samel_ad_nonce');
        $g = function ($k) use ($p) { return get_post_meta($p->ID, '_s_' . $k, true); };
        $end = (int) $g('end');
        $tree = Samel_Tax::tree(); $al = Samel_Tax::alias();
        $cat = (string) $g('cat'); $sub = (string) $g('sub');
        if (isset($al[$cat])) { if (!$sub) $sub = $al[$cat][1]; $cat = $al[$cat][0]; }
        $at = $g('at'); if (!is_array($at)) $at = array();
        ?>
        <table class="form-table" dir="rtl" role="presentation">
            <tr><th>السعر (KD)</th><td><input type="number" step="0.001" name="s_price" value="<?php echo esc_attr($g('price')); ?>"></td></tr>
            <tr><th>القسم</th><td><select name="s_cat"><?php foreach (self::cats() as $k => $v) echo '<option value="' . esc_attr($k) . '"' . selected($cat, $k, false) . '>' . esc_html($v) . '</option>'; ?></select></td></tr>
            <tr><th>القسم الفرعي</th><td><select name="s_sub" id="s_sub"><option value="">—</option><?php
                foreach ($tree as $ck => $cv) foreach ($cv['s'] as $sk => $sn) echo '<option value="' . esc_attr($sk) . '" data-cat="' . esc_attr($ck) . '"' . selected($sub, $sk, false) . '>' . esc_html($sn) . '</option>';
            ?></select></td></tr>
            <tr><th>التفاصيل</th><td id="s_fields"><?php
                foreach ($tree as $ck => $cv) foreach ($cv['f'] as $fd) {
                    $val = ($ck === $cat && isset($at[$fd['k']])) ? $at[$fd['k']] : '';
                    $nm = 's_at[' . $ck . '][' . $fd['k'] . ']';
                    echo '<label style="display:none;margin-bottom:6px" data-cat="' . esc_attr($ck) . '"' . (!empty($fd['on']) ? ' data-on="' . esc_attr(implode(',', $fd['on'])) . '"' : '') . '>' . esc_html($fd['n'] . (!empty($fd['u']) ? ' (' . $fd['u'] . ')' : '')) . ': ';
                    if ($fd['t'] === 's') {
                        echo '<select name="' . esc_attr($nm) . '"><option value="">—</option>';
                        foreach ($fd['o'] as $o) echo '<option' . selected((string) $val, $o, false) . '>' . esc_html($o) . '</option>';
                        echo '</select>';
                    } else {
                        echo '<input type="number" step="any" name="' . esc_attr($nm) . '" value="' . esc_attr($val) . '">';
                    }
                    echo '</label>';
                }
            ?></td></tr>
            <tr><th>المنطقة</th><td><input type="text" name="s_city" value="<?php echo esc_attr($g('city')); ?>" class="regular-text" placeholder="حولي، السالمية..."></td></tr>
            <tr><th>الحالة</th><td><select name="s_cond"><option value="used" <?php selected($g('cond'), 'used'); ?>>مستعمل</option><option value="new" <?php selected($g('cond'), 'new'); ?>>جديد</option></select></td></tr>
            <tr><th>واتساب البائع</th><td><input type="text" name="s_contact" dir="ltr" value="<?php echo esc_attr($g('contact')); ?>" placeholder="965XXXXXXXX"></td></tr>
            <tr><th>رابط صورة (اختياري)</th><td><input type="url" name="s_img" dir="ltr" class="large-text" value="<?php echo esc_attr($g('img')); ?>"><p class="description">أو استخدم «صورة بارزة» من الجانب.</p></td></tr>
            <tr><th>خيارات</th><td>
                <label><input type="checkbox" name="s_verified" value="1" <?php checked($g('verified')); ?>> صامل موثوق</label><br>
                <label><input type="checkbox" name="s_featured" value="1" <?php checked($g('featured')); ?>> إعلان مميز (يظهر في الرئيسية)</label><br>
                <label><input type="checkbox" name="s_auction" value="1" <?php checked($g('auction')); ?>> مزاد مباشر</label>
            </td></tr>
            <tr><th>سعر بداية المزاد (KD)</th><td><input type="number" step="0.001" name="s_start" value="<?php echo esc_attr($g('start')); ?>"></td></tr>
            <tr><th>نهاية المزاد</th><td><input type="datetime-local" name="s_end" value="<?php echo $end ? esc_attr(wp_date('Y-m-d\TH:i', $end)) : ''; ?>"></td></tr>
        </table>
        <script>(function(){var c=document.querySelector('[name=s_cat]'),s=document.getElementById('s_sub'),w=document.getElementById('s_fields');if(!c||!s||!w)return;function u(){var v=c.value;[].forEach.call(s.options,function(o){o.hidden=!!o.dataset.cat&&o.dataset.cat!==v;o.disabled=o.hidden;});if(s.selectedOptions[0]&&s.selectedOptions[0].hidden)s.value='';var sv=s.value;[].forEach.call(w.children,function(l){var on=l.dataset.on?l.dataset.on.split(','):null,show=l.dataset.cat===v&&(!on||!sv||on.indexOf(sv)>-1);l.style.display=show?'block':'none';[].forEach.call(l.querySelectorAll('input,select'),function(i){i.disabled=!show;});});}c.addEventListener('change',u);s.addEventListener('change',u);u();})();</script>
        <?php
    }

    static function save_meta($id, $p) {
        if (!isset($_POST['samel_ad_nonce']) || !wp_verify_nonce($_POST['samel_ad_nonce'], 'samel_ad_meta')) return;
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
        if (!current_user_can('edit_post', $id)) return;
        $in = wp_unslash($_POST);
        $cats = self::cats();
        $cat = isset($in['s_cat'], $cats[$in['s_cat']]) ? $in['s_cat'] : 'cars';
        list($sub, $at) = Samel_Tax::clean($cat, isset($in['s_sub']) ? $in['s_sub'] : '', (isset($in['s_at']) && is_array($in['s_at']) && isset($in['s_at'][$cat])) ? $in['s_at'][$cat] : array());
        $end = 0;
        if (!empty($in['s_end'])) {
            $dt = date_create($in['s_end'], wp_timezone());
            $end = $dt ? $dt->getTimestamp() : 0;
        }
        $vals = array(
            'price' => (float) (isset($in['s_price']) ? $in['s_price'] : 0),
            'cat' => $cat, 'sub' => $sub, 'at' => $at,
            'city' => sanitize_text_field(isset($in['s_city']) ? $in['s_city'] : ''),
            'cond' => (isset($in['s_cond']) && $in['s_cond'] === 'new') ? 'new' : 'used',
            'contact' => preg_replace('/\D/', '', isset($in['s_contact']) ? $in['s_contact'] : ''),
            'img' => esc_url_raw(isset($in['s_img']) ? $in['s_img'] : ''),
            'verified' => empty($in['s_verified']) ? 0 : 1,
            'featured' => empty($in['s_featured']) ? 0 : 1,
            'auction' => empty($in['s_auction']) ? 0 : 1,
            'start' => (float) (isset($in['s_start']) ? $in['s_start'] : 0),
            'end' => $end,
        );
        foreach ($vals as $k => $v) update_post_meta($id, '_s_' . $k, $v);
    }

    // عدّاد مزاد الزائر يبدأ عند موافقة الإدارة على الإعلان
    static function start_auction($id, $p) {
        $days = (int) self::m($id, 'days');
        if ($p->post_status !== 'publish' || !$days || !self::m($id, 'auction') || (int) self::m($id, 'end')) return;
        update_post_meta($id, '_s_end', time() + $days * DAY_IN_SECONDS);
    }

    /* ------------------------------ البيانات ----------------------------- */

    static function bids($id) {
        $b = get_post_meta($id, '_s_bids', true);
        return is_array($b) ? $b : array();
    }

    static function cur($id) {
        $b = self::bids($id);
        if ($b) { $last = end($b); return (float) $last[1]; }
        return (float) self::m($id, 'start');
    }

    static function img_file($id) {
        $f = self::m($id, 'imgfile');
        if (!$f) { $t = get_post_thumbnail_id($id); $f = $t ? get_attached_file($t) : ''; }
        if (!$f || !is_readable($f)) return '';
        $u = wp_upload_dir();
        $base = realpath($u['basedir']);
        $real = realpath($f);
        return ($base && $real && strpos($real, $base) === 0) ? $real : '';
    }

    static function img_url($id) {
        if (self::img_file($id)) {
            return add_query_arg(array('samel_img' => $id, 'v' => get_post_modified_time('U', true, $id)), home_url('/'));
        }
        return (string) self::m($id, 'img');
    }

    // الصور تُخدَّم عبر مسار خاص حتى لا يظهر مسار الرفع في الروابط
    static function serve_img() {
        if (!isset($_GET['samel_img'])) return;
        $id = (int) $_GET['samel_img'];
        $p = get_post($id);
        $f = ($p && $p->post_type === 'samel_ad' && $p->post_status === 'publish') ? self::img_file($id) : '';
        if (!$f) { status_header(404); exit; }
        $ft = wp_check_filetype($f);
        header('Content-Type: ' . ($ft['type'] ? $ft['type'] : 'image/jpeg'));
        header('Content-Length: ' . filesize($f));
        header('Cache-Control: public, max-age=604800');
        readfile($f);
        exit;
    }

    static function auction_state($id) {
        $bids = array_reverse(array_slice(self::bids($id), -15));
        return array('cur' => self::cur($id), 'end' => (int) self::m($id, 'end'), 'now' => time(), 'bids' => $bids, 'n' => count(self::bids($id)));
    }

    static function shape($p) {
        $id = $p->ID;
        $cat = (string) self::m($id, 'cat'); $sub = (string) self::m($id, 'sub');
        $al = Samel_Tax::alias();
        if (isset($al[$cat])) { if (!$sub) $sub = $al[$cat][1]; $cat = $al[$cat][0]; }
        $at = self::m($id, 'at'); if (!is_array($at)) $at = array();
        $a = array(
            'id' => $id, 't' => get_the_title($p), 'd' => wp_strip_all_tags($p->post_content),
            'p' => (float) self::m($id, 'price'), 'city' => (string) self::m($id, 'city'), 'cat' => $cat, 'sub' => $sub, 'at' => (object) $at,
            'cond' => self::m($id, 'cond') ? self::m($id, 'cond') : 'used', 'v' => (int) self::m($id, 'verified'),
            'f' => (int) self::m($id, 'featured'), 'img' => self::img_url($id), 'ts' => (int) get_post_time('U', true, $p),
            'contact' => (string) self::m($id, 'contact'), 'demo' => (int) self::m($id, 'demo'),
        );
        if (self::m($id, 'auction')) {
            $a['au'] = array('start' => (float) self::m($id, 'start')) + self::auction_state($id);
        }
        return $a;
    }

    static function ads_payload() {
        $q = new WP_Query(array('post_type' => 'samel_ad', 'post_status' => 'publish', 'posts_per_page' => 150, 'no_found_rows' => true));
        $out = array();
        foreach ($q->posts as $p) $out[] = self::shape($p);
        return $out;
    }

    // الأقسام الفرعية والفلاتر للواجهة
    static function tax_payload() {
        $o = array();
        foreach (Samel_Tax::tree() as $k => $v) $o[$k] = array('n' => $v['n'], 'i' => $v['i'], 's' => (object) $v['s'], 'f' => $v['f']);
        return $o;
    }

    // نماذج تظهر في الأقسام الفارغة قبل إضافة الإعلانات التجريبية
    static function ex_payload() {
        $o = array();
        foreach (Samel_Tax::demo() as $k => $rows) {
            foreach (array_slice($rows, 0, 3) as $r) $o[$k][] = array($r[0], $r[1], $r[4], (object) $r[5], $r[2]);
        }
        return $o;
    }

    // صور الإعلانات التجريبية من مجلد assets/demo (cars-1.jpg ...)
    static function demo_images() {
        $out = array();
        $files = glob(SAMEL_AI_DIR . 'assets/demo/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', GLOB_BRACE);
        if (!$files) return $out;
        natsort($files);
        foreach ($files as $f) {
            if (!preg_match('/^([a-z_]+)-\d+\./i', basename($f), $m)) continue;
            $out[strtolower($m[1])][] = plugins_url('assets/demo/' . rawurlencode(basename($f)), dirname(__FILE__));
        }
        return $out;
    }

    /* ------------------------------ الشورت كود --------------------------- */

    static function shortcode() {
        static $done = false;
        if ($done) return '';
        $done = true;
        $o = Samel_AI::opts();
        $js  = @file_get_contents(SAMEL_AI_DIR . 'assets/app.js');
        $css = @file_get_contents(SAMEL_AI_DIR . 'assets/app.css');
        if (!$js || !$css) return '';
        $cfg = array(
            'endpoint' => add_query_arg('samel_api', 'app', home_url('/')),
            'token' => Samel_AI::token(), 'cats' => self::cats(), 'tax' => self::tax_payload(), 'ex' => self::ex_payload(), 'ads' => self::ads_payload(), 'now' => time(),
            'whatsapp' => $o['whatsapp'], 'ios' => $o['ios'], 'android' => $o['android'], 'color' => $o['color'],
            'demo' => self::demo_images(), 'logo' => Samel_AI::logo_data('logo-green.png'), 'splashLogo' => Samel_AI::logo_data('logo-white.png'), 'css' => $css,
        );
        return '<div id="samel-app"></div><script type="application/json" id="samel-app-cfg">'
             . wp_json_encode($cfg, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE) . '</script><script>' . $js . '</script>';
    }

    /* ------------------------------ نقاط الاتصال ------------------------- */

    static function limit($key, $max) {
        $ip = apply_filters('samel_ai_client_ip', isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0');
        $k = 'samel_rl_' . md5($key . $ip . gmdate('YmdH'));
        $c = (int) get_transient($k);
        if ($c >= $max) Samel_AI::json(array('error' => 'limit', 'msg' => 'محاولات كثيرة، جرّب بعد قليل.'), 429);
        set_transient($k, $c + 1, HOUR_IN_SECONDS);
    }

    static function fail($msg, $code = 400) { Samel_AI::json(array('error' => 'x', 'msg' => $msg), $code); }

    static function route() {
        $d = json_decode(file_get_contents('php://input'), true);
        if (!is_array($d) || !Samel_AI::token_valid(isset($d['t']) ? $d['t'] : '')) self::fail('حدّث الصفحة وجرّب مرة ثانية.', 403);
        $a = isset($d['a']) ? $d['a'] : '';
        switch ($a) {
            case 'ad':     self::limit('ad', 900);    self::r_ad($d); break;
            case 'bid':    self::limit('bid', 40);    self::r_bid($d); break;
            case 'submit': self::limit('submit', 5);  self::r_submit($d); break;
            case 'my':     self::limit('my', 200);    self::r_my($d); break;
            case 'hide':
            case 'show':   self::limit('vis', 60);    self::r_vis($d, $a); break;
        }
        self::fail('طلب غير معروف', 404);
    }

    static function auction_post($d) {
        $id = isset($d['id']) ? (int) $d['id'] : 0;
        $p = get_post($id);
        if (!$p || $p->post_type !== 'samel_ad' || $p->post_status !== 'publish' || !self::m($id, 'auction')) self::fail('المزاد غير متوفر', 404);
        return $p;
    }

    static function r_ad($d) {
        $p = self::auction_post($d);
        Samel_AI::json(array('ok' => 1) + self::auction_state($p->ID));
    }

    static function r_bid($d) {
        $p = self::auction_post($d);
        $id = $p->ID;
        if (time() >= (int) self::m($id, 'end')) self::fail('انتهى هذا المزاد.');
        $name = mb_substr(sanitize_text_field(isset($d['name']) ? $d['name'] : ''), 0, 30);
        if (mb_strlen($name) < 2) self::fail('اكتب اسمك (حرفين على الأقل).');
        $amt = round((float) (isset($d['amount']) ? $d['amount'] : 0), 3);
        $cur = self::cur($id);
        if ($amt <= $cur) self::fail('لازم تكون مزايدتك أعلى من المزايدة الحالية.');
        if ($amt > max($cur, (float) self::m($id, 'start')) * 5 + 1000) self::fail('المبلغ كبير بشكل غير معتاد، تأكد منه.');
        $b = self::bids($id);
        $b[] = array($name, $amt, time());
        if (count($b) > 200) $b = array_slice($b, -200);
        update_post_meta($id, '_s_bids', $b);
        Samel_AI::json(array('ok' => 1) + self::auction_state($id));
    }

    static function save_image($data, $id) {
        if (!is_string($data) || !preg_match('#^data:image/jpeg;base64,([A-Za-z0-9+/=]+)$#', $data, $m)) return '';
        $bin = base64_decode($m[1], true);
        if (!$bin || strlen($bin) > 600000) return '';
        $info = @getimagesizefromstring($bin);
        if (!$info || $info[2] !== IMAGETYPE_JPEG) return '';
        $up = wp_upload_bits('s' . $id . '-' . wp_generate_password(8, false) . '.jpg', null, $bin);
        return empty($up['error']) ? $up['file'] : '';
    }

    static function r_submit($d) {
        if (!empty($d['hp'])) self::fail('تعذّر الإرسال');
        $cats = self::cats();
        $title = mb_substr(sanitize_text_field(isset($d['title']) ? $d['title'] : ''), 0, 80);
        $desc = mb_substr(sanitize_textarea_field(isset($d['desc']) ? $d['desc'] : ''), 0, 1000);
        $cat = (isset($d['cat']) && isset($cats[$d['cat']])) ? $d['cat'] : '';
        list($sub, $at) = Samel_Tax::clean($cat, isset($d['sub']) ? $d['sub'] : '', isset($d['at']) ? $d['at'] : array());
        $price = isset($d['price']) ? (float) $d['price'] : -1;
        $phone = preg_replace('/\D/', '', isset($d['phone']) ? $d['phone'] : '');
        $name = mb_substr(sanitize_text_field(isset($d['name']) ? $d['name'] : ''), 0, 40);
        if (mb_strlen($title) < 3) self::fail('اكتب عنوانًا للإعلان.');
        if (!$cat) self::fail('اختر القسم.');
        if ($price < 0) self::fail('اكتب السعر.');
        if (strlen($phone) < 8 || strlen($phone) > 15) self::fail('رقم الواتساب غير صحيح.');
        if (mb_strlen($name) < 2) self::fail('اكتب اسمك.');

        $id = wp_insert_post(array('post_type' => 'samel_ad', 'post_status' => 'pending', 'post_title' => $title, 'post_content' => $desc), true);
        if (is_wp_error($id)) self::fail('تعذّر حفظ الإعلان، جرّب مرة ثانية.', 500);
        $key = wp_generate_password(20, false);
        $file = !empty($d['img']) ? self::save_image($d['img'], $id) : '';
        $meta = array(
            'price' => $price, 'cat' => $cat, 'sub' => $sub, 'at' => $at, 'city' => mb_substr(sanitize_text_field(isset($d['city']) ? $d['city'] : ''), 0, 40),
            'cond' => (isset($d['cond']) && $d['cond'] === 'new') ? 'new' : 'used', 'contact' => $phone, 'seller' => $name,
            'edit_key' => $key, 'imgfile' => $file,
        );
        if (!empty($d['auction'])) {
            $days = isset($d['days']) ? (int) $d['days'] : 3;
            $meta += array('auction' => 1, 'start' => $price, 'days' => in_array($days, array(1, 3, 7), true) ? $days : 3);
        }
        foreach ($meta as $k => $v) update_post_meta($id, '_s_' . $k, $v);
        Samel_AI::json(array('ok' => 1, 'id' => $id, 'k' => $key));
    }

    static function owned($it) {
        if (!is_array($it) || !isset($it['id'], $it['k'])) return null;
        $p = get_post((int) $it['id']);
        if (!$p || $p->post_type !== 'samel_ad') return null;
        $k = (string) self::m($p->ID, 'edit_key');
        return ($k !== '' && hash_equals($k, (string) $it['k'])) ? $p : null;
    }

    static function r_my($d) {
        $out = array();
        $items = (isset($d['items']) && is_array($d['items'])) ? array_slice($d['items'], 0, 30) : array();
        foreach ($items as $it) {
            $p = self::owned($it);
            if (!$p) continue;
            $st = 'review';
            if ($p->post_status === 'publish') {
                $st = (self::m($p->ID, 'auction') && time() >= (int) self::m($p->ID, 'end')) ? 'ended' : 'active';
            } elseif ($p->post_status === 'draft') {
                $st = 'ended';
            } elseif ($p->post_status === 'trash') {
                continue;
            }
            $out[] = array('id' => $p->ID, 't' => get_the_title($p), 'p' => (float) self::m($p->ID, 'price'), 'st' => $st,
                           'hid' => (int) self::m($p->ID, 'hidden'), 'ts' => (int) get_post_time('U', true, $p),
                           'img' => $p->post_status === 'publish' ? self::img_url($p->ID) : '');
        }
        Samel_AI::json(array('ok' => 1, 'items' => $out));
    }

    static function r_vis($d, $a) {
        $p = self::owned($d);
        if (!$p) self::fail('غير مصرّح', 403);
        if ($a === 'hide' && $p->post_status === 'publish') {
            wp_update_post(array('ID' => $p->ID, 'post_status' => 'draft'));
            update_post_meta($p->ID, '_s_hidden', 1);
        } elseif ($a === 'show' && $p->post_status === 'draft' && self::m($p->ID, 'hidden')) {
            wp_update_post(array('ID' => $p->ID, 'post_status' => 'publish'));
            delete_post_meta($p->ID, '_s_hidden');
        }
        Samel_AI::json(array('ok' => 1));
    }

    /* ------------------------- إعلانات تجريبية ---------------------------- */

    static function seed() {
        if (!current_user_can('manage_options')) wp_die('غير مسموح');
        check_admin_referer('samel_ai_seed');
        $q = get_posts(array('post_type' => 'samel_ad', 'post_status' => 'any', 'numberposts' => -1, 'meta_key' => '_s_demo', 'meta_value' => '1'));
        if (isset($_POST['do']) && $_POST['do'] === 'delete') {
            foreach ($q as $p) wp_delete_post($p->ID, true);
            $msg = 'تم حذف جميع الإعلانات التجريبية.';
        } else {
            // إعادة بناء مجموعة العرض التجريبي لتجنب التكرار عند الضغط أكثر من مرة.
            foreach ($q as $p) wp_delete_post($p->ID, true);
            $sets = Samel_Tax::demo(); $n = 0;
            foreach ($sets as $cat => $rows) {
                foreach ($rows as $r) {
                    $id = wp_insert_post(array('post_type' => 'samel_ad', 'post_status' => 'publish', 'post_title' => $r[0], 'post_content' => $r[3]));
                    if (is_wp_error($id) || !$id) continue;
                    $meta = array('cat' => $cat, 'sub' => $r[4], 'at' => $r[5], 'price' => $r[1], 'city' => $r[2], 'cond' => 'used', 'verified' => 0, 'featured' => 1, 'demo' => 1, 'contact' => '');
                    foreach ($meta as $k => $v) update_post_meta($id, '_s_' . $k, $v);
                    $n++;
                }
            }
            $msg = 'تمت إضافة ' . $n . ' إعلانًا تجريبيًا موزعة على ' . count($sets) . ' قسمًا.';
        }
        set_transient('samel_ai_notice_' . get_current_user_id(), array('ok', $msg), 60);
        wp_safe_redirect(admin_url('admin.php?page=samel-ai'));
        exit;
    }
}
