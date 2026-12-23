const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const storePath = path.join(root, 'data', 'store.json');
const backupPath = path.join(root, 'data', 'store.json.backup-20261209-products-and-images');
const productImageDir = path.join(root, 'public', 'images', 'products');
const photoSourcesPath = path.join(root, 'data', 'product-image-sources.json');
const store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
const photoSources = JSON.parse(fs.readFileSync(photoSourcesPath, 'utf8'));
const heroPhoto = 'https://images.unsplash.com/photo-1792005121928-a8a295721f68?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=2400';

function defaultColorOptions(product) {
    const details = `${product.name || ''} ${product.sport || ''} ${product.category || ''}`.toLocaleLowerCase('vi');
    if (/bóng đá|futsal/.test(details)) return ['Trắng', 'Vàng', 'Đỏ'];
    if (/bóng chuyền/.test(details)) return ['Trắng', 'Xanh dương', 'Đỏ'];
    if (/bóng rổ/.test(details)) return ['Cam', 'Nâu', 'Đen'];
    if (/bóng tennis|vợt tennis|cầu lông|vợt cầu lông/.test(details)) return ['Đen', 'Xanh navy', 'Đỏ'];
    if (/bơi lội|kính bơi|mũ bơi/.test(details)) return ['Đen', 'Xanh dương', 'Hồng'];
    if (/yoga|pilates/.test(details)) return ['Tím', 'Xanh lá', 'Đen'];
    if (/quần áo|áo |quần /.test(details)) return ['Đen', 'Trắng', 'Xanh navy'];
    if (/giày/.test(details)) return ['Đen', 'Trắng', 'Xám'];
    if (/phụ kiện/.test(details)) return ['Đen', 'Xanh dương', 'Đỏ'];
    return ['Đen', 'Xanh dương', 'Đỏ'];
}

const newProducts = [
    { id: 63, name: 'Áo bóng đá ProVent thoáng khí', category: 'Quần áo thể thao', sport: 'Bóng đá', price: 390000, stock: 28, sizes: ['S', 'M', 'L', 'XL'], unit: 'Cái', description: 'Áo bóng đá lưới thoáng khí, phom vận động cho các buổi tập trên sân.', specs: 'Vải polyester · Tay ngắn · Thoát ẩm nhanh' },
    { id: 64, name: 'Quần short bóng đá FlexPlay', category: 'Quần áo thể thao', sport: 'Bóng đá', price: 260000, stock: 34, sizes: ['S', 'M', 'L', 'XL'], unit: 'Cái', description: 'Quần short nhẹ có lưng thun co giãn, dễ di chuyển khi đá bóng.', specs: 'Vải nhẹ · Lưng thun · Túi hai bên' },
    { id: 65, name: 'Bóng futsal kiểm soát Pro 4', category: 'Dụng cụ tập luyện', sport: 'Futsal', price: 490000, stock: 16, sizes: ['Size 4'], unit: 'Quả', description: 'Bóng futsal size 4 có độ nảy thấp để kiểm soát tốt trên sân trong nhà.', specs: 'Size 4 · Độ nảy thấp · Bề mặt PU' },
    { id: 66, name: 'Găng tay thủ môn bám dính GripMax', category: 'Phụ kiện', sport: 'Bóng đá', price: 590000, stock: 12, sizes: ['8', '9', '10'], unit: 'Đôi', description: 'Găng thủ môn có lòng bàn tay phủ cao su tăng độ bám khi bắt bóng.', specs: 'Lòng găng latex · Cổ tay dán · Cặp trái phải' },
    { id: 67, name: 'Bảo vệ ống đồng bóng đá AirShield', category: 'Phụ kiện', sport: 'Bóng đá', price: 190000, stock: 25, sizes: ['S', 'M', 'L'], unit: 'Cặp', description: 'Cặp ốp ống đồng nhẹ có đệm lót mềm cho buổi tập bóng đá.', specs: 'Vỏ nhựa · Đệm EVA · Dây cố định' },
    { id: 68, name: 'Vớ bóng đá cổ cao MatchDay', category: 'Phụ kiện', sport: 'Bóng đá', price: 120000, stock: 40, sizes: ['S', 'M', 'L'], unit: 'Đôi', description: 'Vớ cổ cao co giãn giúp cố định ống đồng khi thi đấu.', specs: 'Cổ cao · Gót và mũi gia cố · Co giãn' },
    { id: 69, name: 'Vợt cầu lông SpeedFlex 4U', category: 'Dụng cụ tập luyện', sport: 'Cầu lông', price: 990000, stock: 14, sizes: ['G4', 'G5'], unit: 'Cái', description: 'Vợt cầu lông trọng lượng nhẹ cho các pha xoay trở nhanh.', specs: '4U · Khung graphite · Cân bằng' },
    { id: 70, name: 'Ống cầu lông lông vũ 12 quả', category: 'Dụng cụ tập luyện', sport: 'Cầu lông', price: 320000, stock: 20, sizes: ['12 quả'], unit: 'Ống', description: 'Cầu lông lông vũ có quỹ đạo ổn định cho buổi tập và thi đấu phong trào.', specs: '12 quả · Lông vũ · Đế cork' },
    { id: 71, name: 'Giày cầu lông CourtGrip Pro', category: 'Giày thể thao', sport: 'Cầu lông', price: 1250000, stock: 11, sizes: ['38', '39', '40', '41', '42', '43'], unit: 'Đôi', description: 'Giày sân trong nhà với đế bám hỗ trợ di chuyển ngang trên sân cầu lông.', specs: 'Đế non-marking · Thân lưới · Đệm gót' },
    { id: 72, name: 'Túi đựng vợt cầu lông CourtBag 6', category: 'Phụ kiện', sport: 'Cầu lông', price: 520000, stock: 10, sizes: ['6 vợt'], unit: 'Cái', description: 'Túi có ngăn đựng vợt và ngăn phụ cho quần áo, phụ kiện.', specs: 'Ngăn vợt giữ nhiệt · Quai đeo vai · Ngăn phụ' },
    { id: 73, name: 'Giày chạy địa hình TrailGrip 2', category: 'Giày thể thao', sport: 'Chạy bộ', price: 1790000, stock: 13, sizes: ['38', '39', '40', '41', '42', '43'], unit: 'Đôi', description: 'Giày chạy địa hình có gai đế bám đường mòn và thân lưới thoáng.', specs: 'Đế gai cao su · Mũi gia cố · Thân mesh' },
    { id: 74, name: 'Áo khoác chạy bộ WindLite', category: 'Quần áo thể thao', sport: 'Chạy bộ', price: 690000, stock: 15, sizes: ['S', 'M', 'L', 'XL'], unit: 'Cái', description: 'Áo khoác gió mỏng có thể gấp gọn, phù hợp chạy ngoài trời.', specs: 'Vải chắn gió nhẹ · Khóa kéo · Chi tiết phản quang' },
    { id: 75, name: 'Đai chạy bộ phản quang RunSafe', category: 'Phụ kiện', sport: 'Chạy bộ', price: 210000, stock: 23, sizes: ['Điều chỉnh được'], unit: 'Cái', description: 'Đai eo ôm gọn để mang điện thoại và chìa khóa khi chạy.', specs: 'Túi khóa kéo · Dây co giãn · Viền phản quang' },
    { id: 76, name: 'Đồng hồ thể thao PulseTrack', category: 'Phụ kiện', sport: 'Chạy bộ', price: 1390000, stock: 9, sizes: ['One size'], unit: 'Cái', description: 'Đồng hồ thể thao theo dõi thời gian và nhịp luyện tập cơ bản.', specs: 'Màn hình dễ đọc · Dây silicone · Chống nước sinh hoạt' },
    { id: 77, name: 'Thảm yoga Balance Eco 8mm', category: 'Dụng cụ tập luyện', sport: 'Yoga & Pilates', price: 450000, stock: 18, sizes: ['183 × 61 cm'], unit: 'Tấm', description: 'Thảm yoga dày 8 mm có bề mặt bám cho bài tập đứng và sàn.', specs: 'Dày 8 mm · Bề mặt chống trượt · Có dây cuộn' },
    { id: 78, name: 'Bộ dây kháng lực vòng 5 mức', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', price: 230000, stock: 26, sizes: ['5 mức lực'], unit: 'Bộ', description: 'Bộ dây vòng nhiều mức lực cho bài tập chân, mông và khởi động.', specs: '5 dây vải · Túi đựng · Có mức lực phân biệt' },
    { id: 79, name: 'Dây nhảy tốc độ vòng bi SprintX', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', price: 185000, stock: 31, sizes: ['Điều chỉnh được'], unit: 'Cái', description: 'Dây nhảy tốc độ có tay cầm vòng bi cho bài tập cardio.', specs: 'Dây cáp bọc nhựa · Tay cầm chống trượt · Tùy chỉnh chiều dài' },
    { id: 80, name: 'Con lăn massage cơ DeepRelief 45cm', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', price: 340000, stock: 16, sizes: ['45 cm'], unit: 'Cái', description: 'Con lăn massage bề mặt vân nổi hỗ trợ thả lỏng cơ sau khi tập.', specs: 'Dài 45 cm · Lõi cứng · Vân nổi' },
    { id: 81, name: 'Găng tay tập gym PowerGrip', category: 'Phụ kiện', sport: 'Gym & Fitness', price: 240000, stock: 20, sizes: ['S', 'M', 'L', 'XL'], unit: 'Đôi', description: 'Găng tập tạ có đệm lòng bàn tay và quai quấn cổ tay.', specs: 'Lòng bàn tay có đệm · Thoáng khí · Cặp đôi' },
    { id: 82, name: 'Ghế tập tạ gấp gọn HomeFit', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', price: 1490000, stock: 7, sizes: ['Gấp gọn'], unit: 'Cái', description: 'Ghế tập khung thép có thể gấp để tiết kiệm diện tích tại nhà.', specs: 'Khung thép · Đệm mút · Tải trọng tối đa 200 kg' },
    { id: 83, name: 'Bình lắc protein shaker 700ml', category: 'Phụ kiện', sport: 'Gym & Fitness', price: 145000, stock: 29, sizes: ['700 ml'], unit: 'Cái', description: 'Bình lắc có lưới trộn giúp pha đồ uống bổ sung sau buổi tập.', specs: '700 ml · Nắp khóa · Lưới trộn tháo rời' },
    { id: 84, name: 'Bóng rổ thi đấu Indoor Pro size 7', category: 'Dụng cụ tập luyện', sport: 'Bóng rổ', price: 690000, stock: 17, sizes: ['Size 7'], unit: 'Quả', description: 'Bóng rổ size 7 có rãnh sâu cho cảm giác cầm nắm chắc tay.', specs: 'Size 7 · Bề mặt composite · Dùng trong nhà' },
    { id: 85, name: 'Giày bóng rổ CourtRise Mid', category: 'Giày thể thao', sport: 'Bóng rổ', price: 1890000, stock: 10, sizes: ['39', '40', '41', '42', '43'], unit: 'Đôi', description: 'Giày bóng rổ cổ vừa có đệm gót và đế bám cho các pha đổi hướng.', specs: 'Cổ mid · Đệm gót · Đế cao su đa hướng' },
    { id: 86, name: 'Bóng chuyền SoftTouch Pro size 5', category: 'Dụng cụ tập luyện', sport: 'Bóng chuyền', price: 470000, stock: 18, sizes: ['Size 5'], unit: 'Quả', description: 'Bóng chuyền size 5 bề mặt mềm, thích hợp tập luyện trong nhà.', specs: 'Size 5 · Vỏ PU mềm · Van bơm tiêu chuẩn' },
    { id: 87, name: 'Kính bơi AquaClear chống mờ', category: 'Phụ kiện', sport: 'Bơi lội', price: 290000, stock: 20, sizes: ['Điều chỉnh được'], unit: 'Cái', description: 'Kính bơi có dây điều chỉnh và đệm silicone ôm quanh mắt.', specs: 'Tròng chống mờ · Dây silicone · Có hộp đựng' },
    { id: 88, name: 'Phao ván tập bơi Kickboard', category: 'Dụng cụ tập luyện', sport: 'Bơi lội', price: 240000, stock: 14, sizes: ['43 × 28 cm'], unit: 'Cái', description: 'Ván nổi hỗ trợ người tập luyện động tác chân trong hồ bơi.', specs: 'EVA nổi · Cạnh bo tròn · Hai lỗ cầm' },
    { id: 89, name: 'Vợt tennis Control Ace 285g', category: 'Dụng cụ tập luyện', sport: 'Tennis', price: 1590000, stock: 8, sizes: ['Grip 2', 'Grip 3'], unit: 'Cái', description: 'Vợt tennis khung graphite composite, trọng lượng cân bằng cho người chơi phong trào.', specs: '285 g · Mặt vợt 100 in² · Dây đan sẵn' },
    { id: 90, name: 'Bóng tennis tập luyện Extra Bounce 3 quả', category: 'Dụng cụ tập luyện', sport: 'Tennis', price: 180000, stock: 22, sizes: ['3 quả'], unit: 'Ống', description: 'Bộ bóng tennis bọc nỉ có độ nảy ổn định cho các bài tập cơ bản.', specs: '3 quả · Lõi cao su · Ống đựng có nắp' }
].map(product => ({ ...product, brand: 'SportStore', salePrice: 0, active: true, image: `/images/products/product-${String(product.id).padStart(3, '0')}.svg`, imageFallback: `/images/products/product-${String(product.id).padStart(3, '0')}.svg`, createdAt: '', updatedAt: '' }));

if (!fs.existsSync(backupPath)) fs.copyFileSync(storePath, backupPath);
const originalProducts = JSON.parse(fs.readFileSync(backupPath, 'utf8')).products;
const originalImages = Object.fromEntries(originalProducts.map(product => [String(product.id), product.image]));
const existingIds = new Set(store.products.map(product => Number(product.id)));
for (const product of newProducts) if (!existingIds.has(product.id)) store.products.push(product);
for (const product of store.products) {
    const id = String(product.id);
    const fallbackImage = `/images/products/product-${String(product.id).padStart(3, '0')}.svg`;
    const sourcedPhoto = photoSources[id]?.url;
    const photo = sourcedPhoto || originalImages[id];
    if (sourcedPhoto || (photo && (!product.image || product.image === fallbackImage || product.image === photo || product.image === originalImages[id]))) product.image = photo;
    if (!product.imageFallback) product.imageFallback = fallbackImage;
    if (!Array.isArray(product.colors) || product.colors.length === 0) product.colors = defaultColorOptions(product);
}
if (!Array.isArray(store.banners)) store.banners = [];
if (store.banners[0] && store.banners[0].image === '/images/home-hero.svg') store.banners[0].image = heroPhoto;
fs.writeFileSync(storePath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');

function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);
}

const palettes = [
    ['#176b4d', '#b7dc43', '#f0a452'], ['#274c77', '#7bc8a4', '#f3c969'],
    ['#873f4e', '#f2a65a', '#f4d06f'], ['#334e68', '#8ab17d', '#e76f51'],
    ['#4a4e69', '#a7c957', '#ee6c4d'], ['#1d7874', '#f4a261', '#a8dadc']
];

function productKind(name) {
    const text = name.toLowerCase();
    if (text.includes('vợt')) return 'racket';
    if (text.includes('cầu lông') && (text.includes('ống') || text.includes('lông vũ'))) return 'shuttle';
    if (text.includes('giày')) return 'shoe';
    if (text.includes('bóng') && !text.includes('bóng đá') && !text.includes('bóng chuyền') && !text.includes('bóng rổ')) return 'ball';
    if (text.includes('bóng đá') || text.includes('bóng chuyền') || text.includes('bóng rổ') || text.includes('futsal') || text.includes('bóng tennis')) return 'ball';
    if (text.includes('áo') || text.includes('áo khoác')) return 'shirt';
    if (text.includes('quần short')) return 'shorts';
    if (text.includes('tất') || text.includes('vớ')) return 'socks';
    if (text.includes('găng tay')) return 'gloves';
    if (text.includes('quấn cán')) return 'grip';
    if (text.includes('bảo vệ') || text.includes('ống đồng') || text.includes('băng gối')) return 'guards';
    if (text.includes('bình nước') || text.includes('shaker')) return 'bottle';
    if (text.includes('túi') || text.includes('balo') || text.includes('duffel')) return 'bag';
    if (text.includes('thảm')) return 'mat';
    if (text.includes('dây') && (text.includes('kháng lực') || text.includes('kéo giãn'))) return 'bands';
    if (text.includes('dây nhảy')) return 'rope';
    if (text.includes('con lăn')) return 'roller';
    if (text.includes('ghế')) return 'bench';
    if (text.includes('tạ') || text.includes('đĩa tạ')) return 'weight';
    if (text.includes('kính bơi')) return 'goggles';
    if (text.includes('mũ bơi')) return 'cap';
    if (text.includes('chân vịt')) return 'fins';
    if (text.includes('khăn')) return 'towel';
    if (text.includes('mũ chạy')) return 'cap';
    if (text.includes('đèn')) return 'light';
    if (text.includes('đồng hồ')) return 'watch';
    if (text.includes('vòng pilates')) return 'ring';
    if (text.includes('gạch yoga')) return 'block';
    if (text.includes('lưới')) return 'net';
    if (text.includes('đai')) return 'belt';
    if (text.includes('vòng tay') || text.includes('cổ tay')) return 'wristband';
    if (text.includes('ván tập bơi') || text.includes('kickboard')) return 'kickboard';
    return 'accessory';
}

function illustration(kind, main, accent, light, id, meta = '') {
    const outline = '#203b32';
    if (kind === 'shoe') return `<path d="M102 257c48 5 89-14 120-49l52 45c24 20 58 32 97 36 36 4 62 22 72 47l-9 28H126c-30 0-50-16-46-40l7-42c2-14 8-24 15-25z" fill="${main}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M100 326h342c7 0 11 7 8 14l-5 10H125c-26 0-37-9-25-24z" fill="${light}" stroke="${outline}" stroke-width="7"/><path d="M232 222l39 34m-58-20 40 38m-62-25 40 39m54-35 60 15" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/><path d="M120 288c39 8 77 4 108-9" fill="none" stroke="${light}" stroke-width="6"/>${id % 2 ? '<path d="M310 298l22 3m-57-14 20 5" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' : ''}`;
    if (kind === 'ball') {
        const sport = String(meta).toLowerCase();
        if (sport.includes('tennis')) return `<circle cx="270" cy="258" r="133" fill="#d5e754" stroke="${outline}" stroke-width="8"/><path d="M157 184c39 18 68 44 83 76 16 34 16 69 3 106m162-292c-39 18-68 44-83 76-16 34-16 69-3 106" fill="none" stroke="#fffef1" stroke-width="15"/><path d="M169 169c38 20 66 46 81 77m151-103c-38 20-66 46-81 77" fill="none" stroke="${accent}" stroke-width="4" opacity=".8"/>`;
        if (sport.includes('bóng rổ')) return `<circle cx="270" cy="258" r="133" fill="#d97831" stroke="${outline}" stroke-width="8"/><path d="M138 238c84-28 179-28 264 0m-266 42c88 30 180 30 264 0M232 130c-27 78-27 178 0 256m75-256c26 78 26 178 0 256" fill="none" stroke="#252b28" stroke-width="11"/><circle cx="220" cy="211" r="8" fill="${accent}"/>`;
        if (sport.includes('bóng chuyền')) return `<circle cx="270" cy="258" r="133" fill="${light}" stroke="${outline}" stroke-width="8"/><path d="M154 174c69-36 148-33 219 7m-233 65c64-4 121 14 165 57m-15-162c-12 74 11 141 70 196m-164-7c60-51 133-65 215-39" fill="none" stroke="${main}" stroke-width="18" stroke-linecap="round"/><path d="M181 151c37 8 71 23 101 49" fill="none" stroke="${accent}" stroke-width="10"/>`;
        return `<circle cx="270" cy="258" r="133" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M171 153l63 42-22 73 59 40-10 79m103-234-62 42 22 73-59 40 10 79" fill="none" stroke="${light}" stroke-width="12" stroke-linejoin="round"/><path d="M234 195l72 0 26 73-61 40-59-40z" fill="${accent}" stroke="${outline}" stroke-width="5"/>`;
    }
    if (kind === 'racket') return `<ellipse cx="270" cy="195" rx="94" ry="126" transform="rotate(24 270 195)" fill="${light}" stroke="${outline}" stroke-width="9"/><ellipse cx="270" cy="195" rx="76" ry="105" transform="rotate(24 270 195)" fill="none" stroke="${main}" stroke-width="5"/><path d="M212 91l117 211M176 151l164 91M176 235l164-84M211 298l118-210" stroke="${accent}" stroke-width="4"/><path d="M286 305l50 99 27-14-52-100z" fill="${main}" stroke="${outline}" stroke-width="7"/><path d="M339 397l28 49-29 16-30-49z" fill="${accent}" stroke="${outline}" stroke-width="6"/>`;
    if (kind === 'shuttle') return `<path d="M270 313l-93-157 12-38 84 28 82-28 12 38z" fill="${light}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M270 313L189 118m81 195l84-195m-84 195l-1-167m-76-28l161 0" stroke="${accent}" stroke-width="8"/><path d="M235 300l35 82 35-82-35-29z" fill="${main}" stroke="${outline}" stroke-width="8"/><ellipse cx="270" cy="385" rx="39" ry="17" fill="${accent}" stroke="${outline}" stroke-width="7"/>`;
    if (kind === 'shirt') return `<path d="M202 117l-83 39-48 87 58 36 30-43v151h222V236l30 43 58-36-48-87-83-39c-14 29-37 43-68 43s-54-14-68-43z" fill="${main}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M202 117c11 30 32 43 68 43s57-13 68-43" fill="none" stroke="${light}" stroke-width="10"/><path d="M270 165v218m-106-97h212" stroke="${accent}" stroke-width="9" opacity=".9"/><path d="M92 230l31 20m355-20-31 20" stroke="${light}" stroke-width="7"/>`;
    if (kind === 'shorts') return `<path d="M139 117h262l-18 127-39 167H244l-36-116-35 116H98L139 117z" fill="${main}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M139 117h262l-8 52H130z" fill="${light}" stroke="${outline}" stroke-width="7"/><path d="M270 170l-26 123m45-123 26 123" fill="none" stroke="${accent}" stroke-width="9"/>`;
    if (kind === 'socks') return `<path d="M186 115h95v170c0 32 32 47 87 48l64 5v77H292c-74 0-106-37-106-103z" fill="${light}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M186 115h95v62h-95zm0 86h95v22h-95zm0 43h95v18h-95z" fill="${main}"/><path d="M316 346h111" stroke="${accent}" stroke-width="10"/>`;
    if (kind === 'gloves') return `<path d="M176 377c-18-29-18-70-9-106l29-118c5-22 35-17 31 8l-12 74 15-129c3-25 37-23 35 3l-5 123 17-135c3-25 38-22 35 4l-11 136 19-109c4-23 37-17 32 8l-18 133 24-60c10-23 41-7 32 16l-38 106c-12 34-35 54-75 54h-50z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M200 316c40 14 87 17 128 4m-100-83l45 5m-41-49 45 5" stroke="${accent}" stroke-width="11" stroke-linecap="round"/>`;
    if (kind === 'guards') return `<path d="M207 111c48-31 111-31 158 0l-14 203c-4 61-30 96-66 96s-62-35-66-96z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M215 156h142l-8 123H223z" fill="${light}" stroke="${outline}" stroke-width="6"/><path d="M212 297h143m-126 49h109" stroke="${accent}" stroke-width="12" stroke-linecap="round"/>`;
    if (kind === 'bottle') return `<path d="M225 124h90v47l29 32v184c0 21-16 37-37 37h-74c-21 0-37-16-37-37V203l29-32z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M225 124h90v36h-90z" fill="${accent}" stroke="${outline}" stroke-width="7"/><path d="M196 246h148v91H196z" fill="${light}" opacity=".9"/><path d="M211 270h118m-118 27h118" stroke="${main}" stroke-width="8"/><path d="M243 94h55" stroke="${outline}" stroke-width="12" stroke-linecap="round"/>`;
    if (kind === 'bag') return `<path d="M161 196l54-59h111l54 59v197H161z" fill="${main}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/><path d="M217 137c3-52 104-52 107 0" fill="none" stroke="${outline}" stroke-width="13"/><path d="M195 234h150v88H195z" fill="${light}" stroke="${outline}" stroke-width="6"/><path d="M213 254h113m-113 25h113" stroke="${accent}" stroke-width="8"/><path d="M179 202l-24 105m241-105 24 105" stroke="${outline}" stroke-width="10"/>`;
    if (kind === 'mat') return `<rect x="145" y="149" width="260" height="206" rx="24" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M177 171v162m37-162v162m37-162v162m37-162v162m37-162v162m37-162v162" stroke="${light}" stroke-width="6" opacity=".85"/><path d="M363 146c61 0 81 21 81 61v119c0 22-18 39-39 39" fill="none" stroke="${accent}" stroke-width="18"/>`;
    if (kind === 'bands' || kind === 'rope' || kind === 'belt') return `<path d="M166 215c38-99 174-112 244-43 58 57 43 140-22 179-63 38-173 30-216-21-24-28-27-73-6-115z" fill="none" stroke="${main}" stroke-width="30"/><path d="M179 215c31-71 137-83 193-35 45 40 34 98-18 129-50 30-137 25-173-17-19-22-19-52-2-77z" fill="none" stroke="${light}" stroke-width="11"/><path d="M251 192l24 116m-64-96 91 72m-55-112-22 130" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>`;
    if (kind === 'roller') return `<rect x="145" y="190" width="250" height="132" rx="58" transform="rotate(-23 270 256)" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M174 292l44-100m1 132 45-99m1 132 44-100m4 82 43-96" stroke="${accent}" stroke-width="17" stroke-linecap="round"/><ellipse cx="150" cy="302" rx="23" ry="64" transform="rotate(67 150 302)" fill="${light}" stroke="${outline}" stroke-width="7"/>`;
    if (kind === 'bench') return `<path d="M182 150h232l-25 52H172z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M195 202l-49 166m228-166 39 166m-155-166v166m-95 0h285" stroke="${outline}" stroke-width="15" stroke-linecap="round"/><path d="M237 218h110" stroke="${light}" stroke-width="9"/>`;
    if (kind === 'weight') return `<rect x="145" y="218" width="250" height="34" rx="17" fill="#6d7d7c" stroke="${outline}" stroke-width="7"/><path d="M143 160h38v151h-38zm-44 24h38v103H99zm265-24h38v151h-38zm44 24h38v103h-38z" fill="${main}" stroke="${outline}" stroke-width="7"/><path d="M149 180h27m199 0h27" stroke="${light}" stroke-width="8"/>`;
    if (kind === 'goggles') return `<path d="M93 226c16-40 40-57 80-55l97 8 98-8c40-2 64 15 80 55l-20 68c-9 29-29 44-58 44h-40c-32 0-48-18-60-51-12 33-28 51-60 51h-40c-29 0-49-15-58-44z" fill="${light}" stroke="${outline}" stroke-width="9"/><path d="M110 233c19-22 39-32 68-31l68 6-16 85c-6 22-20 32-42 32h-31c-25 0-39-12-46-34zm380 0c-19-22-39-32-68-31l-68 6 16 85c6 22 20 32 42 32h31c25 0 39-12 46-34z" fill="${main}" opacity=".78"/><path d="M244 245h52" stroke="${accent}" stroke-width="13"/>`;
    if (kind === 'cap') return `<path d="M130 285c4-95 63-157 146-157 68 0 120 42 142 123-89-19-190-7-288 34z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M130 285c-16 6-30 28-25 47 78-30 162-40 246-28 35 5 57 13 78 27-5-30-13-52-27-80-98-23-188-13-272 34z" fill="${light}" stroke="${outline}" stroke-width="8"/><path d="M262 133v87" stroke="${accent}" stroke-width="8"/>`;
    if (kind === 'fins') return `<path d="M167 123c55-21 116-14 155 32l49 165c10 35-9 67-42 71l-134 13c-29 3-50-22-44-52l31-151z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M180 150c44-9 83-1 110 28m-97 21 126 157m-140-117 114 113" fill="none" stroke="${light}" stroke-width="10" stroke-linecap="round"/><path d="M171 311l179-21" stroke="${accent}" stroke-width="12"/>`;
    if (kind === 'watch') return `<path d="M228 92h84l21 90-17 148 19 79h-94l19-79-17-148z" fill="${main}" stroke="${outline}" stroke-width="8"/><rect x="170" y="177" width="200" height="156" rx="38" fill="${light}" stroke="${outline}" stroke-width="9"/><rect x="193" y="199" width="154" height="112" rx="23" fill="#183a33"/><path d="M220 270l31-32 23 17 41-40" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="300" cy="215" r="6" fill="#fff"/>`;
    if (kind === 'ring') return `<ellipse cx="270" cy="257" rx="104" ry="143" fill="none" stroke="${main}" stroke-width="28"/><path d="M179 175l-44-28m227 28 44-28M165 330l-38 27m286-27 38 27" stroke="${accent}" stroke-width="19" stroke-linecap="round"/><path d="M192 180c44-50 111-62 157-35" fill="none" stroke="${light}" stroke-width="12"/>`;
    if (kind === 'block') return `<path d="M148 174l206-56 105 76-207 61z" fill="${light}" stroke="${outline}" stroke-width="8"/><path d="M148 174v138l104 75V255z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M252 255l207-61v138l-207 55z" fill="${accent}" stroke="${outline}" stroke-width="8"/>`;
    if (kind === 'net') return `<path d="M123 147h294v210H123z" fill="${light}" fill-opacity=".45" stroke="${outline}" stroke-width="8"/><path d="M123 190h294m-294 43h294m-294 43h294m-294 43h294m-245-172v210m49-210v210m49-210v210m49-210v210m49-210v210" stroke="${main}" stroke-width="5"/><path d="M107 127v250m326-250v250" stroke="${accent}" stroke-width="12" stroke-linecap="round"/>`;
    if (kind === 'kickboard') return `<path d="M170 125h200l45 49-18 181-59 38H173l-47-43 10-180z" fill="${main}" stroke="${outline}" stroke-width="9" stroke-linejoin="round"/><path d="M175 155h193m-190 208h156m-140-20 30-180m119 178 24-180" stroke="${light}" stroke-width="9" stroke-linecap="round"/><ellipse cx="173" cy="162" rx="19" ry="27" fill="#f1f5ef" stroke="${outline}" stroke-width="6"/><ellipse cx="365" cy="162" rx="19" ry="27" fill="#f1f5ef" stroke="${outline}" stroke-width="6"/>`;
    if (kind === 'towel') return `<path d="M157 132h260l-25 227H132z" fill="${light}" stroke="${outline}" stroke-width="8"/><path d="M146 204h262m-270 64h263" stroke="${main}" stroke-width="21"/><path d="M177 359l-6 23m39-19-5 21m40-18-4 21m39-18-3 21m38-18-2 21m38-18-1 21" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>`;
    if (kind === 'light') return `<path d="M205 162h116l45 56-27 141H181l-24-141z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M191 220h145l-18 101H205z" fill="${light}" stroke="${outline}" stroke-width="7"/><path d="M220 249h88m-77 28h66" stroke="${accent}" stroke-width="9" stroke-linecap="round"/><path d="M214 358l-20 37m126-37 20 37" stroke="${outline}" stroke-width="9" stroke-linecap="round"/>`;
    if (kind === 'wristband') return `<path d="M167 167c91-57 158 100 250 42l29 62c-93 58-160-99-251-42z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M187 180c85-54 153 102 239 47m-218-15c85-54 152 103 239 48" fill="none" stroke="${light}" stroke-width="9"/><path d="M201 179l-21 78m110-39-19 78m112-38-20 77" stroke="${accent}" stroke-width="8"/>`;
    if (kind === 'grip') return `<g transform="rotate(-25 270 250)"><rect x="225" y="100" width="95" height="270" rx="22" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M225 145h95m-95 40h95m-95 40h95m-95 40h95m-95 40h95" stroke="${light}" stroke-width="12"/><path d="M236 164h74m-74 80h74m-74 80h74" stroke="${accent}" stroke-width="7"/></g>`;
    if (kind === 'accessory') return `<path d="M132 305c0-96 59-155 138-155s138 59 138 155H132z" fill="${main}" stroke="${outline}" stroke-width="8"/><path d="M110 307h320v33H110z" fill="${light}" stroke="${outline}" stroke-width="7"/><path d="M207 191h125" stroke="${accent}" stroke-width="12" stroke-linecap="round"/><circle cx="270" cy="259" r="24" fill="${accent}"/>`;
    return illustration('accessory', main, accent, light, id);
}

function productSvg(product) {
    const [main, accent, light] = palettes[(Number(product.id) - 1) % palettes.length];
    const kind = productKind(product.name);
    const sport = escapeXml(product.sport || 'Đa môn');
    const sportLabel = escapeXml((product.sport || 'Đa môn').toUpperCase());
    const label = escapeXml(product.name);
    const art = illustration(kind, main, accent, light, Number(product.id), `${product.name} ${product.sport || ''}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="460" viewBox="0 0 600 460" role="img" aria-labelledby="title desc"><title id="title">${label}</title><desc id="desc">Minh họa sản phẩm ${label} cho môn ${sport}</desc><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7faf6"/><stop offset="1" stop-color="#e7f0e9"/></linearGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#17382b" flood-opacity=".16"/></filter></defs><rect width="600" height="460" rx="28" fill="url(#bg)"/><circle cx="500" cy="84" r="104" fill="${accent}" opacity=".17"/><circle cx="93" cy="369" r="112" fill="${main}" opacity=".08"/><path d="M0 390c116-31 202-7 300 8s194 17 300-14v76H0z" fill="#dbe8dd" opacity=".72"/><rect x="30" y="28" width="166" height="31" rx="15" fill="#fff" opacity=".9"/><text x="47" y="49" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#245940">${sportLabel}</text><g filter="url(#shadow)">${art}</g><rect x="408" y="373" width="154" height="42" rx="21" fill="#fff" opacity=".9"/><text x="485" y="399" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#245940">SPORTSTORE · ${String(product.id).padStart(3, '0')}</text></svg>`;
}

function heroSvg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="760" viewBox="0 0 1920 760"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#092d23"/><stop offset=".58" stop-color="#126142"/><stop offset="1" stop-color="#397d53"/></linearGradient><radialGradient id="glow"><stop stop-color="#b7dc43" stop-opacity=".44"/><stop offset="1" stop-color="#b7dc43" stop-opacity="0"/></radialGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="24" stdDeviation="23" flood-color="#021b14" flood-opacity=".36"/></filter></defs><rect width="1920" height="760" fill="url(#bg)"/><circle cx="1500" cy="380" r="570" fill="url(#glow)"/><circle cx="1630" cy="-30" r="310" fill="#fff" opacity=".045"/><path d="M1080 760c72-226 194-358 382-401 180-41 335 56 458 205v196z" fill="#061f18" opacity=".2"/><path d="M1147 0c98 117 167 232 210 346s70 252 83 414" fill="none" stroke="#d8f16a" stroke-opacity=".12" stroke-width="3"/><g filter="url(#shadow)"><circle cx="1444" cy="254" r="136" fill="#f2a34a" stroke="#f8f5eb" stroke-width="9"/><path d="M1351 155c81 38 132 100 164 207m-221-74c85-28 181-28 298 1m-148-170c-47 77-64 171-44 272" fill="none" stroke="#fff4da" stroke-width="12" stroke-linecap="round"/><path d="M1534 468c56 12 86 42 93 85l-26 28h-269c-22 0-34-16-28-34l12-37c53-1 96-24 126-63l35 30c16 14 33 22 57 25z" fill="#e9efe7" stroke="#173a2d" stroke-width="9" stroke-linejoin="round"/><path d="M1326 570h297l-8 23h-264c-19 0-30-8-25-23z" fill="#b7dc43"/><path d="M1423 471l34 27m-57-12 36 30m-57-14 35 29" stroke="#176b4d" stroke-width="9" stroke-linecap="round"/><path d="M1684 215h31v300h-31zm31 112h180v29h-180zm-31-134h31v36h-31zm0 319h31v36h-31z" fill="#becbc5" stroke="#173a2d" stroke-width="8"/><circle cx="1745" cy="342" r="54" fill="#f0aa53" stroke="#173a2d" stroke-width="8"/><path d="M1711 326c23 8 42 26 51 51m-72-28c31-10 61-9 91 0" fill="none" stroke="#fff2d8" stroke-width="6"/></g><g fill="none" stroke="#e4f2e5" stroke-opacity=".25"><circle cx="1780" cy="135" r="26"/><circle cx="1780" cy="135" r="50"/><circle cx="1780" cy="135" r="75"/></g><path d="M0 662c289-32 498-16 728 0s360 14 511-13 392-42 681 12v99H0z" fill="#041d16" opacity=".24"/></svg>`;
}

fs.mkdirSync(productImageDir, { recursive: true });
for (const product of store.products) fs.writeFileSync(path.join(productImageDir, `product-${String(product.id).padStart(3, '0')}.svg`), productSvg(product), 'utf8');
fs.writeFileSync(path.join(root, 'public', 'images', 'home-hero.svg'), heroSvg(), 'utf8');

const coreImageNames = ['soccer', 'badminton', 'gym', 'runningWear', 'running', 'soccerBoots', 'accessory', 'socks'];
const coreImages = Object.fromEntries(coreImageNames.map((name, index) => [name, store.products[index].image]));
const coreImageFallbacks = Object.fromEntries(coreImageNames.map((name, index) => [name, store.products[index].imageFallback]));
const additionalProducts = store.products.filter(product => Number(product.id) > 8);
const catalogSource = `const catalogImages = ${JSON.stringify(coreImages, null, 4)};\n\nconst catalogImageFallbacks = ${JSON.stringify(coreImageFallbacks, null, 4)};\n\nconst additionalProducts = ${JSON.stringify(additionalProducts, null, 4)};\n\nmodule.exports = { catalogImages, catalogImageFallbacks, additionalProducts };\n`;
fs.writeFileSync(path.join(root, 'backend', 'catalog-products.js'), catalogSource, 'utf8');

const storeDataPath = path.join(root, 'public', 'js', 'store-data.js');
const oldStoreData = fs.readFileSync(storeDataPath, 'utf8');
const promotionsMarker = '    const defaultPromotions =';
const promotionsIndex = oldStoreData.indexOf(promotionsMarker);
if (promotionsIndex < 0) throw new Error('Could not find default promotions section in public/js/store-data.js');
const storeDataPrefix = `(function () {\n    const productKey = 'sportstoreAdminProducts';\n    const promotionKey = 'sportstorePromotions';\n    const categoryKey = 'sportstoreCategories';\n    const catalog = ${JSON.stringify(store.products, null, 8)};\n`;
const storeDataSuffix = oldStoreData.slice(promotionsIndex)
    .replaceAll("'5'", "'6'")
    .replace("image: typeof savedImage === 'string' && savedImage.startsWith('/images/') ? savedImage : product.image", "image: typeof savedImage === 'string' && !/^\\/images\\/products\\/product-\\d{3}\\.svg$/.test(savedImage) ? savedImage : product.image");
fs.writeFileSync(storeDataPath, `${storeDataPrefix}${storeDataSuffix}`, 'utf8');

console.log(`Catalog contains ${store.products.length} products with sourced product photos, local fallbacks, and an animated hero banner.`);
