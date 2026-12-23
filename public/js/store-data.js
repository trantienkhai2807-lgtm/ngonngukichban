(function () {
    const productKey = 'sportstoreAdminProducts';
    const promotionKey = 'sportstorePromotions';
    const categoryKey = 'sportstoreCategories';
    const catalog = [
        {
                "id": 1,
                "name": "Bóng Đá FIFA Quality Pro",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng đá",
                "brand": "Molten",
                "price": 1250000,
                "salePrice": 1090000,
                "stock": 38,
                "sizes": [
                        "Size 5"
                ],
                "image": "https://contents.mediadecathlon.com/p2571328/1cr1/k%24bcd3c25846279cde8d74b9996aef2566/balon-de-futbol-termosellado-talla-5-blanco-fifa-quality-pro.jpg?f=1600x0&format=auto",
                "description": "Bóng thi đấu chất lượng cao với bề mặt bền bỉ, kiểm soát bóng ổn định và chống thấm nước.",
                "specs": "Size 5 · Da PU · Khâu nhiệt · Đạt chuẩn thi đấu",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-001.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 2,
                "name": "Vợt Cầu Lông Yonex Astrox",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "brand": "Yonex",
                "price": 2150000,
                "salePrice": 0,
                "stock": 9,
                "sizes": [
                        "G4",
                        "G5"
                ],
                "image": "https://sportskingdom.in/cdn/shop/files/Astrox_100zz_5_sportskingdom.webp?v=1757364470&width=1024",
                "description": "Vợt cầu lông cân bằng, trợ lực tốt, phù hợp với lối chơi thiên công và luyện tập thường xuyên.",
                "specs": "Trọng lượng 4U · Cán G4/G5 · Thân vợt graphite",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "2026-12-08T17:41:25.687Z",
                "imageFallback": "/images/products/product-002.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 3,
                "name": "Tạ Đơn Rubber Hex 10kg",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "LivePro",
                "price": 450000,
                "salePrice": 0,
                "stock": 13,
                "sizes": [
                        "10 kg"
                ],
                "image": "https://media.takealot.com/covers_images/7b4c33debfa5489ab1dab4cd34b08b84/s-zoom.file",
                "description": "Tạ đơn bọc cao su chống trượt, thiết kế lục giác chống lăn, phù hợp tập luyện tại nhà.",
                "specs": "Khối lượng 10 kg · Lõi thép · Bọc cao su",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "2026-12-08T17:41:35.062Z",
                "imageFallback": "/images/products/product-003.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 4,
                "name": "Áo chạy bộ Aero Dry",
                "category": "Quần áo thể thao",
                "sport": "Chạy bộ",
                "brand": "Nike",
                "price": 690000,
                "salePrice": 590000,
                "stock": 23,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://assets.adidas.com/images/h_2000%2Cf_auto%2Cq_auto%2Cfl_lossy%2Cc_fill%2Cg_auto/db8de4cb27b54cf79046eacb4348a8ad_9366/Own_the_Run_Tee_Blue_JX2212_01_laydown.jpg",
                "description": "Áo thể thao nhẹ, thoáng khí và nhanh khô, giúp bạn thoải mái trong từng buổi chạy.",
                "specs": "Polyester tái chế · Công nghệ thoát ẩm · Form regular",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-004.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xanh navy"
                ]
        },
        {
                "id": 5,
                "name": "Giày chạy bộ Cloud Runner",
                "category": "Giày thể thao",
                "sport": "Chạy bộ",
                "brand": "Adidas",
                "price": 1890000,
                "salePrice": 1690000,
                "stock": 17,
                "sizes": [
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://www.holabirdsports.com/cdn/shop/files/044606_5.jpg?v=1769796625&width=2048",
                "description": "Giày chạy bộ đệm êm, bám đường tốt và hỗ trợ chuyển động tự nhiên trên nhiều cung đường.",
                "specs": "Đế cao su chống trượt · Thân mesh thoáng khí",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-005.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xám"
                ]
        },
        {
                "id": 6,
                "name": "Giày bóng đá sân cỏ nhân tạo TF",
                "category": "Giày thể thao",
                "sport": "Bóng đá",
                "brand": "Puma",
                "price": 1450000,
                "salePrice": 0,
                "stock": 8,
                "sizes": [
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://gfx.r-gol.com/media/res/products/381/202381/465x605/108597-02_1.webp",
                "description": "Giày TF với đế bám sân nhân tạo, upper mềm giúp cảm giác bóng và di chuyển linh hoạt.",
                "specs": "Đế TF · Upper tổng hợp · Sân cỏ nhân tạo",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-006.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 7,
                "name": "Bình nước thể thao Sprint 750ml",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "Adidas",
                "price": 290000,
                "salePrice": 0,
                "stock": 35,
                "sizes": [
                        "750 ml"
                ],
                "image": "https://www.footballstore.ru/images/gal/28863/goods_28863_0.jpg?cm=2252",
                "description": "Bình nước gọn nhẹ, nắp bật tiện dụng, dễ mang theo khi tập luyện và di chuyển.",
                "specs": "Dung tích 750 ml · Nhựa không BPA",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-007.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 8,
                "name": "Tất thể thao Performance",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "Nike",
                "price": 220000,
                "salePrice": 0,
                "stock": 41,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://www.socksforliving.com.au/cdn/shop/files/IMG_2271.webp?v=1749437463&width=1920",
                "description": "Tất thể thao co giãn, đệm êm ở vùng chịu lực và thoáng khí khi vận động.",
                "specs": "Cotton pha sợi co giãn · Đệm lòng bàn chân",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-008.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 9,
                "name": "Tạ ấm Kettlebell cao su 8kg",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 590000,
                "salePrice": 0,
                "stock": 18,
                "sizes": [
                        "8 kg"
                ],
                "image": "https://www.matchusports.de/wp-content/uploads/sites/3/2024/01/Kettlebell-2.png",
                "description": "Tạ ấm gọn cho các bài squat, deadlift và tập sức mạnh tại nhà.",
                "specs": "8 kg · Lõi thép · Bọc cao su chống trượt",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-009.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 10,
                "name": "Thảm tập Gym chống trượt 8mm",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 390000,
                "salePrice": 0,
                "stock": 24,
                "sizes": [
                        "183 × 61 cm"
                ],
                "image": "https://i5.walmartimages.com/asr/1ab47dab-00f4-435b-971a-de1ab30d5ad6.295f1cb83439efcff147c12b4eb2816a.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768",
                "description": "Thảm tập có bề mặt bám, phù hợp bài tập sàn và giãn cơ.",
                "specs": "Dày 8 mm · Bề mặt chống trượt · Có dây cuộn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-010.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 11,
                "name": "Bộ dây kháng lực 5 mức",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 260000,
                "salePrice": 0,
                "stock": 30,
                "sizes": [
                        "5 mức lực"
                ],
                "image": "https://gleesonsport.ie/cdn/shop/files/055834.jpg?v=1755001623",
                "description": "Bộ dây kháng lực nhiều mức cho bài tập thân trên, chân và khởi động.",
                "specs": "5 dây · Túi đựng · Dùng tại nhà hoặc phòng tập",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-011.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 12,
                "name": "Con lăn giãn cơ Foam Roller 45cm",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 320000,
                "salePrice": 0,
                "stock": 16,
                "sizes": [
                        "45 cm"
                ],
                "image": "https://contents.mediadecathlon.com/m21656996/k%24d612ba242c19ade89a34b6660a18615f/picture.jpg?f=3000x0&format=auto",
                "description": "Con lăn hỗ trợ thư giãn cơ sau buổi tập và các bài mobility.",
                "specs": "Dài 45 cm · Lõi cứng · Bề mặt vân nổi",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-012.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 13,
                "name": "Găng tay tập tạ có quấn cổ tay",
                "category": "Phụ kiện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 210000,
                "salePrice": 0,
                "stock": 21,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://seibertron-outdoor.com/cdn/shop/files/fitness-pro-2-black-gallery-01.jpg?v=1783392190",
                "description": "Găng tập có đệm lòng bàn tay và dây quấn cổ tay điều chỉnh được.",
                "specs": "Lòng bàn tay có đệm · Dây quấn cổ tay",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-013.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 14,
                "name": "Dây nhảy tốc độ có vòng bi",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 180000,
                "salePrice": 0,
                "stock": 35,
                "sizes": [
                        "Điều chỉnh chiều dài"
                ],
                "image": "https://down-id.img.susercontent.com/file/id-11134207-7qul3-lhh1atmy8qsp96",
                "description": "Dây nhảy nhẹ, có thể điều chỉnh chiều dài theo người tập.",
                "specs": "Dây bọc nhựa · Tay cầm chống trượt · Có vòng bi",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-014.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 15,
                "name": "Ghế gập tập bụng đa năng",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 1250000,
                "salePrice": 0,
                "stock": 8,
                "sizes": [
                        "Gấp gọn"
                ],
                "image": "https://fromrebel.com/cdn/shop/files/Multifunctional_Sit_up_Bench-2_grande.jpg?v=1757432701",
                "description": "Ghế tập bụng có thể gập lại để cất giữ sau khi sử dụng.",
                "specs": "Khung thép · Đệm mút · Gấp gọn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-015.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 16,
                "name": "Cặp đĩa tạ cao su 5kg",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "brand": "SportStore",
                "price": 520000,
                "salePrice": 0,
                "stock": 12,
                "sizes": [
                        "2 × 5 kg"
                ],
                "image": "https://dynamofitness.com.au/cdn/shop/products/5kg_olympic_rubber_weight_plates_1.jpg?v=1671658184&width=1024",
                "description": "Cặp đĩa tạ bọc cao su dùng với thanh tạ tương thích.",
                "specs": "2 đĩa · Tổng 10 kg · Lỗ cốt tiêu chuẩn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-016.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 17,
                "name": "Áo chạy bộ AirFlow tay ngắn",
                "category": "Quần áo thể thao",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 420000,
                "salePrice": 0,
                "stock": 26,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://assets.adidas.com/images/w_600%2Cf_auto%2Cq_auto/895ea772973342c09893af56009eb3fc_9366/Own_the_Run_Tee_Blue_IC7626_01_laydown.jpg",
                "description": "Áo chạy bộ nhẹ, phom vận động thoải mái cho tập luyện ngoài trời.",
                "specs": "Vải polyester · Tay ngắn · Phom regular",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-017.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xanh navy"
                ]
        },
        {
                "id": 18,
                "name": "Quần short chạy bộ FlexRun",
                "category": "Quần áo thể thao",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 350000,
                "salePrice": 0,
                "stock": 21,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://assets.adidas.com/images/w_500%2Cf_auto%2Cq_auto/7b01a054a9ca41979fd4ea8c8a22a3ad_9366/Shorts_de_Running_Adizero_Essentials_Verde_JM8310_HM30.jpg",
                "description": "Quần short chạy bộ có túi nhỏ để đựng vật dụng cá nhân.",
                "specs": "Vải nhẹ · Lưng thun · Túi khóa kéo",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-018.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xanh navy"
                ]
        },
        {
                "id": 19,
                "name": "Giày chạy bộ RoadLite",
                "category": "Giày thể thao",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 1390000,
                "salePrice": 0,
                "stock": 15,
                "sizes": [
                        "38",
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://contents.mediadecathlon.com/p2411518/k%2409a307fc984c981440c8ffe32a292127/picture.jpg",
                "description": "Giày chạy bộ đế nhẹ, phù hợp chạy đường bằng và tập luyện hằng ngày.",
                "specs": "Thân lưới · Đế cao su · Dây buộc",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-019.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xám"
                ]
        },
        {
                "id": 20,
                "name": "Đai chạy bộ đựng điện thoại",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 190000,
                "salePrice": 0,
                "stock": 28,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "image": "https://runninglab.my/cdn/shop/files/SPIbeltwithWindow-Black.png?v=1717128314&width=1214",
                "description": "Đai đeo gọn giúp mang điện thoại và chìa khóa khi chạy.",
                "specs": "Dây co giãn · Túi khóa kéo · Có chi tiết phản quang",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-020.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 21,
                "name": "Đèn kẹp giày chạy bộ",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 160000,
                "salePrice": 0,
                "stock": 19,
                "sizes": [
                        "Cặp 2 chiếc"
                ],
                "image": "https://www.aduroproducts.com/cdn/shop/products/S-SHOL-03_Main_1024x1024.jpg?v=1571611720",
                "description": "Đèn nhỏ kẹp vào giày để tăng khả năng nhận diện khi chạy buổi tối.",
                "specs": "2 đèn · 3 chế độ sáng · Pin thay được",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-021.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xám"
                ]
        },
        {
                "id": 22,
                "name": "Mũ chạy bộ thoáng khí",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 240000,
                "salePrice": 0,
                "stock": 17,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "image": "https://image.rakuten.co.jp/t-martshop/cabinet/07171192/11207539/0288-12.jpg",
                "description": "Mũ vành nhẹ, có dây điều chỉnh cho các buổi chạy ngoài trời.",
                "specs": "Vải nhẹ · Thoáng khí · Khóa điều chỉnh phía sau",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-022.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 23,
                "name": "Bình nước cầm tay chạy bộ 500ml",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 220000,
                "salePrice": 0,
                "stock": 23,
                "sizes": [
                        "500 ml"
                ],
                "image": "https://cdn.hstatic.net/products/200000931659/binh-nuoc-cam-tay-salomon-active-handheld-500ml-lc1928600__2__f6aa999cbe394bb8a0e23ecf27f4cf7f_grande.png",
                "description": "Bình nước nhỏ gọn kèm quai cầm cho các buổi chạy.",
                "specs": "Dung tích 500 ml · Nắp bật · Quai cầm",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-023.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 24,
                "name": "Vớ chạy bộ cổ ngắn",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "brand": "SportStore",
                "price": 95000,
                "salePrice": 0,
                "stock": 40,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://bizweb.dktcdn.net/thumb/grande/100/463/160/products/tat-chay-bo-kiotool-1.jpg",
                "description": "Vớ cổ ngắn co giãn, phù hợp mang cùng giày chạy bộ.",
                "specs": "Vải co giãn · Cổ ngắn · Bán theo đôi",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-024.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 25,
                "name": "Bóng đá tập luyện sân cỏ size 5",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 390000,
                "salePrice": 0,
                "stock": 25,
                "sizes": [
                        "Size 5"
                ],
                "image": "https://contents.mediadecathlon.com/p2571152/k%24ba750c7e79515995e3f0de2ddd460aa9/machine-stitched-football-f100-size-5-white.jpg",
                "description": "Bóng tập luyện size 5 dùng cho sân cỏ và hoạt động ngoài trời.",
                "specs": "Size 5 · Vỏ tổng hợp · Bơm kim tiêu chuẩn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-025.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 26,
                "name": "Giày bóng đá sân cỏ nhân tạo StreetGrip",
                "category": "Giày thể thao",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 1190000,
                "salePrice": 0,
                "stock": 13,
                "sizes": [
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://gfx.r-gol.com/media/res/products/626/208626/465x605/driw2535tf_1.webp",
                "description": "Giày đế TF dành cho mặt sân cỏ nhân tạo.",
                "specs": "Đế TF · Thân tổng hợp · Dây buộc",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-026.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 27,
                "name": "Áo bóng đá tập luyện DryFit",
                "category": "Quần áo thể thao",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 320000,
                "salePrice": 0,
                "stock": 30,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL",
                        "XXL"
                ],
                "image": "https://thumblr.uniid.it/product/398606/acef8116307c.jpg",
                "description": "Áo tập bóng đá tay ngắn, phom rộng cho vận động trên sân.",
                "specs": "Polyester · Tay ngắn · Phom thể thao",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-027.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 28,
                "name": "Bộ bảo vệ ống đồng bóng đá",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 180000,
                "salePrice": 0,
                "stock": 22,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://cdn.media.amplience.net/i/scheelspoc/75204401863",
                "description": "Miếng bảo vệ ống đồng gọn nhẹ dùng khi đá bóng.",
                "specs": "Vỏ nhựa · Đệm lót · Cặp trái phải",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-028.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 29,
                "name": "Găng tay thủ môn CoreSave",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 490000,
                "salePrice": 0,
                "stock": 9,
                "sizes": [
                        "7",
                        "8",
                        "9",
                        "10"
                ],
                "image": "https://image.ceneostatic.pl/data/products/166485781/i-rekawice-bramkarskie-reusch-attrakt-solid-white-black.jpg",
                "description": "Găng thủ môn có bề mặt bám bóng cho tập luyện.",
                "specs": "Lòng găng phủ cao su · Cổ tay dán",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-029.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 30,
                "name": "Túi đựng giày bóng đá có ngăn thoáng",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "brand": "SportStore",
                "price": 260000,
                "salePrice": 0,
                "stock": 14,
                "sizes": [
                        "One size"
                ],
                "image": "https://www.bestbuysoccer.com/cdn/shop/files/adidas-stadium-ii-team-soccer-shoe-bag-black-4675264.jpg?v=1754157033",
                "description": "Túi riêng để đựng giày sau khi đá bóng.",
                "specs": "Ngăn khóa kéo · Quai xách · Lưới thoáng",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-030.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 31,
                "name": "Vợt cầu lông cân bằng Court 4U",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 890000,
                "salePrice": 0,
                "stock": 18,
                "sizes": [
                        "G4",
                        "G5"
                ],
                "image": "https://static.wixstatic.com/media/23b706_59af083b0eb64a808f728f1e7bed071b~mv2.png/v1/fit/w_912%2Ch_912%2Cq_90%2Cenc_avif%2Cquality_auto/23b706_59af083b0eb64a808f728f1e7bed071b~mv2.png",
                "description": "Vợt cầu lông cân bằng cho người chơi phong trào.",
                "specs": "4U · Khung graphite · Cán G4/G5",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-031.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 32,
                "name": "Ống cầu lông nylon 6 quả",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 135000,
                "salePrice": 0,
                "stock": 32,
                "sizes": [
                        "6 quả"
                ],
                "image": "https://erakiety.com/hpeciai/a7de43e8b0be4c3666dcd48ccfe475c1/eng_pl_Nassau-NCS-N06-Yellow-26538_1.jpg",
                "description": "Ống cầu nylon dùng cho buổi tập và chơi giải trí.",
                "specs": "6 quả · Đầu cork tổng hợp",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-032.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 33,
                "name": "Giày cầu lông CourtMove",
                "category": "Giày thể thao",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 1090000,
                "salePrice": 0,
                "stock": 12,
                "sizes": [
                        "38",
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://contents.mediadecathlon.com/p2387397/k%248a3c671aae0b07e6f30401931900496c/sq/buty-do-badmintona-meskie-perfly-bs-560-lite.jpg?f=800x0&format=auto",
                "description": "Giày sân trong nhà có đế bám cho các bước di chuyển ngang.",
                "specs": "Đế cao su non-marking · Thân lưới · Dây buộc",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-033.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 34,
                "name": "Túi vợt cầu lông 2 ngăn",
                "category": "Phụ kiện",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 420000,
                "salePrice": 0,
                "stock": 11,
                "sizes": [
                        "2 ngăn"
                ],
                "image": "https://down-my.img.susercontent.com/file/sg-11134201-7rblj-llmzwxcry3spce",
                "description": "Túi đựng vợt và phụ kiện cầu lông với hai ngăn riêng.",
                "specs": "2 ngăn khóa kéo · Quai đeo điều chỉnh",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-034.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 35,
                "name": "Quấn cán vợt cầu lông 3 chiếc",
                "category": "Phụ kiện",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 75000,
                "salePrice": 0,
                "stock": 38,
                "sizes": [
                        "3 chiếc"
                ],
                "image": "https://contents.mediadecathlon.com/p1588719/k%244cf4c145b5a66ce6e00dba1a857d69f8/grip-raket-badminton-superior-x-3-kuning-merah-biru-kuikma-8552608.jpg?f=1920x0&format=auto",
                "description": "Bộ quấn cán thay thế giúp tay cầm vợt chắc hơn.",
                "specs": "3 quấn cán · Bề mặt thấm hút",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-035.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 36,
                "name": "Lưới cầu lông di động",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "brand": "SportStore",
                "price": 790000,
                "salePrice": 0,
                "stock": 7,
                "sizes": [
                        "Cao 1.55 m"
                ],
                "image": "https://shopping.c.yimg.jp/lib/sportsjapan/ac334-1.jpg",
                "description": "Bộ lưới gọn có thể tháo lắp cho sân tập tạm thời.",
                "specs": "Khung tháo rời · Túi mang theo",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-036.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 37,
                "name": "Bóng rổ Indoor Outdoor size 7",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng rổ",
                "brand": "SportStore",
                "price": 520000,
                "salePrice": 0,
                "stock": 20,
                "sizes": [
                        "Size 7"
                ],
                "image": "https://contents.mediadecathlon.com/p2154454/k%249da7a68c29d32ae7472a8d3b1cbf6aaa/sq/Ballon%2Bde%2Bbasketball%2Btaille%2B7%2BBT500%2Borange%2Bbeige%2Bjaune.jpg",
                "description": "Bóng rổ size 7 dùng cho sân trong nhà hoặc ngoài trời.",
                "specs": "Size 7 · Bề mặt cao su · Rãnh bám tay",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-037.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 38,
                "name": "Áo bóng rổ hai mặt Reversible",
                "category": "Quần áo thể thao",
                "sport": "Bóng rổ",
                "brand": "SportStore",
                "price": 340000,
                "salePrice": 0,
                "stock": 16,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://shop.soulsport.no/bilder_nettbutikk/159c12a3545c550f26ebb346c1d91f69-image.jpeg",
                "description": "Áo bóng rổ hai mặt giúp đổi màu đội khi tập luyện.",
                "specs": "Vải lưới · Hai mặt · Phom rộng",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-038.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 39,
                "name": "Giày bóng rổ hỗ trợ cổ chân CourtRise",
                "category": "Giày thể thao",
                "sport": "Bóng rổ",
                "brand": "SportStore",
                "price": 1590000,
                "salePrice": 0,
                "stock": 10,
                "sizes": [
                        "39",
                        "40",
                        "41",
                        "42",
                        "43",
                        "44"
                ],
                "image": "https://contents.mediadecathlon.com/p2033216/k%24bef203844771b00f204e3952e4de3db5/gi%C3%A0y-ch%C6%A1i-b%C3%B3ng-r%E1%BB%95-protect-120-cho-nam-n%E1%BB%AF-m%E1%BB%9Bi-ch%C6%A1i-%C4%91en-%C4%91%E1%BB%8F-tarmak-8540398.jpg",
                "description": "Giày bóng rổ cổ cao dùng cho tập luyện trên sân.",
                "specs": "Cổ cao · Đế cao su · Thân lưới tổng hợp",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-039.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 40,
                "name": "Băng cổ tay bóng rổ cặp đôi",
                "category": "Phụ kiện",
                "sport": "Bóng rổ",
                "brand": "SportStore",
                "price": 110000,
                "salePrice": 0,
                "stock": 25,
                "sizes": [
                        "One size"
                ],
                "image": "https://static.nike.com/a/images/c_limit%2Cw_592%2Cf_auto/t_product_v1/u_126ab356-44d8-4a06-89b4-fcdcc8df0245%2Cc_scale%2Cfl_relative%2Cw_1.0%2Ch_1.0%2Cfl_layer_apply/laboxi8ohopvrughamms/JORDAN%2BJUMPMAN%2BWRISTBANDS%2B2%2BPK.png",
                "description": "Băng cổ tay co giãn dùng trong buổi tập bóng rổ.",
                "specs": "Cặp 2 chiếc · Vải co giãn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-040.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 41,
                "name": "Lưới thay thế vành bóng rổ",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng rổ",
                "brand": "SportStore",
                "price": 145000,
                "salePrice": 0,
                "stock": 13,
                "sizes": [
                        "12 móc"
                ],
                "image": "https://cdn11.bigcommerce.com/s-8jy95dyy51/images/stencil/1280x1280/products/705/1673/09608000_nylonnet-rim__75565.1759957726.jpg?c=1",
                "description": "Lưới thay thế có móc gắn vào vành rổ tiêu chuẩn.",
                "specs": "12 móc · Dây tổng hợp",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-041.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 42,
                "name": "Bóng chuyền tập luyện mềm",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng chuyền",
                "brand": "SportStore",
                "price": 390000,
                "salePrice": 0,
                "stock": 17,
                "sizes": [
                        "Size 5"
                ],
                "image": "https://contents.mediadecathlon.com/s1247861/k%2403cc3d275426ef5eb621b77c9dd24344/45ec3f2c-1c49-4733-9bc4-beeeafe44c94.jpg?f=1920x0&format=auto",
                "description": "Bóng chuyền tập luyện có bề mặt mềm, dễ cầm nắm.",
                "specs": "Size 5 · Vỏ tổng hợp · Van bơm tiêu chuẩn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-042.svg",
                "colors": [
                        "Trắng",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 43,
                "name": "Giày bóng chuyền CourtJump",
                "category": "Giày thể thao",
                "sport": "Bóng chuyền",
                "brand": "SportStore",
                "price": 1290000,
                "salePrice": 0,
                "stock": 9,
                "sizes": [
                        "38",
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "image": "https://www.allvolleyball.com/cdn/shop/files/ASICS_Men_s_Upcourt_6_Volleyball_Shoe_Black_White_-_3.jpg?v=1748616855&width=1214",
                "description": "Giày tập sân trong nhà cho các bài di chuyển và bật nhảy.",
                "specs": "Đế cao su · Thân lưới · Dây buộc",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-043.svg",
                "colors": [
                        "Trắng",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 44,
                "name": "Băng bảo vệ đầu gối bóng chuyền",
                "category": "Phụ kiện",
                "sport": "Bóng chuyền",
                "brand": "SportStore",
                "price": 230000,
                "salePrice": 0,
                "stock": 14,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://www.tactikosports.com/cdn/shop/files/par-rodilleras-mikasa-negras-sr-professional.jpg?v=1777592887&width=533",
                "description": "Cặp băng gối đệm nhẹ dùng khi tập luyện bóng chuyền.",
                "specs": "Cặp 2 chiếc · Đệm trước gối · Co giãn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-044.svg",
                "colors": [
                        "Trắng",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 45,
                "name": "Áo bóng chuyền tập luyện",
                "category": "Quần áo thể thao",
                "sport": "Bóng chuyền",
                "brand": "SportStore",
                "price": 310000,
                "salePrice": 0,
                "stock": 18,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "image": "https://jpn.mizuno.com/static/mallDefault/images/goods/zoom1000/SH_V2MAB23025_XL.jpg",
                "description": "Áo tay ngắn nhẹ cho các buổi tập và thi đấu phong trào.",
                "specs": "Vải polyester · Phom thể thao",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-045.svg",
                "colors": [
                        "Trắng",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 46,
                "name": "Vợt Tennis Control 285g",
                "category": "Dụng cụ tập luyện",
                "sport": "Tennis",
                "brand": "SportStore",
                "price": 1390000,
                "salePrice": 0,
                "stock": 8,
                "sizes": [
                        "Grip 2",
                        "Grip 3"
                ],
                "image": "https://static.wixstatic.com/media/0fd8ef_5d06f80ba2764b8bbe0e99cd2cc89cc7~mv2.jpg/v1/fill/w_2000%2Ch_2000%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/0fd8ef_5d06f80ba2764b8bbe0e99cd2cc89cc7~mv2.jpg",
                "description": "Vợt tennis trọng lượng vừa cho người chơi phong trào.",
                "specs": "285 g · Mặt vợt 100 in² · Khung graphite composite",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-046.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 47,
                "name": "Bóng tennis tập luyện 3 quả",
                "category": "Dụng cụ tập luyện",
                "sport": "Tennis",
                "brand": "SportStore",
                "price": 165000,
                "salePrice": 0,
                "stock": 20,
                "sizes": [
                        "3 quả"
                ],
                "image": "https://poundstretcher.co.uk/cdn/shop/files/337214-pro-sport-tennis-balls-3pk-v1.jpg?v=1747677572&width=1214",
                "description": "Bộ bóng tennis dùng cho buổi tập và chơi giải trí.",
                "specs": "3 quả · Vỏ nỉ · Lõi cao su",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-047.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 48,
                "name": "Quấn cán vợt tennis ComfortGrip",
                "category": "Phụ kiện",
                "sport": "Tennis",
                "brand": "SportStore",
                "price": 95000,
                "salePrice": 0,
                "stock": 27,
                "sizes": [
                        "3 chiếc"
                ],
                "image": "https://cdn.hstatic.net/products/200001107852/wr8448802_0_slam_overgrip_3_pack_china_smu_pink_78eeef902c064e15a34b921bfd1ed818_1024x1024.jpeg",
                "description": "Bộ quấn cán giúp tăng độ bám khi cầm vợt tennis.",
                "specs": "3 chiếc · Bề mặt thấm hút",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-048.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 49,
                "name": "Túi tennis đựng 3 vợt",
                "category": "Phụ kiện",
                "sport": "Tennis",
                "brand": "SportStore",
                "price": 490000,
                "salePrice": 0,
                "stock": 7,
                "sizes": [
                        "3 vợt"
                ],
                "image": "https://images.tcdn.com.br/img/img_prod/1256528/raqueteira_prokennex_tour_tripla_x12_3353_1_c8049d5c775015d67b3aab6422ee1dff.jpg",
                "description": "Túi đựng vợt tennis và phụ kiện với dây đeo vai.",
                "specs": "Ngăn vợt có khóa · Quai đeo điều chỉnh",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-049.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 50,
                "name": "Kính bơi chống mờ AquaClear",
                "category": "Phụ kiện",
                "sport": "Bơi lội",
                "brand": "SportStore",
                "price": 260000,
                "salePrice": 0,
                "stock": 18,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "image": "https://www.viewswim.ph/cdn/shop/products/V630ASAM-black-blue.jpg?v=1739158847&width=1445",
                "description": "Kính bơi có dây điều chỉnh và đệm quanh mắt.",
                "specs": "Tròng trong · Dây silicone · Có hộp đựng",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-050.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 51,
                "name": "Mũ bơi silicone ôm đầu",
                "category": "Phụ kiện",
                "sport": "Bơi lội",
                "brand": "SportStore",
                "price": 130000,
                "salePrice": 0,
                "stock": 24,
                "sizes": [
                        "One size"
                ],
                "image": "https://www.swimoutlet.com/cdn/shop/files/8638895554728-blueobc.jpg?v=1770823412",
                "description": "Mũ bơi silicone co giãn dùng khi tập luyện trong hồ.",
                "specs": "Silicone · Co giãn · Tái sử dụng",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-051.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 52,
                "name": "Chân vịt ngắn tập bơi",
                "category": "Dụng cụ tập luyện",
                "sport": "Bơi lội",
                "brand": "SportStore",
                "price": 420000,
                "salePrice": 0,
                "stock": 10,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://www.gosupps.com/media/catalog/product/cache/25/image/9df78eab33525d08d6e5fb8d27136e95/7/1/71VivrLA14L.jpg",
                "description": "Chân vịt ngắn hỗ trợ bài tập kỹ thuật chân trong hồ bơi.",
                "specs": "Cặp trái phải · Lưỡi ngắn · Cao su mềm",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-052.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 53,
                "name": "Túi chống nước bơi lội 10L",
                "category": "Phụ kiện",
                "sport": "Bơi lội",
                "brand": "SportStore",
                "price": 240000,
                "salePrice": 0,
                "stock": 15,
                "sizes": [
                        "10 L"
                ],
                "image": "https://down-id.img.susercontent.com/file/id-11134207-7r98w-lthuljaos6iq68",
                "description": "Túi cuộn miệng dung tích nhỏ để đựng đồ sau khi bơi.",
                "specs": "10 L · Miệng cuộn · Quai đeo",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-053.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 54,
                "name": "Thảm Yoga Balance 6mm",
                "category": "Dụng cụ tập luyện",
                "sport": "Yoga & Pilates",
                "brand": "SportStore",
                "price": 420000,
                "salePrice": 0,
                "stock": 18,
                "sizes": [
                        "183 × 61 cm"
                ],
                "image": "https://www.yogastudiostore.com/cdn/shop/files/lqzptyqblgc_grande.jpg?v=1761904718",
                "description": "Thảm yoga có độ dày vừa cho các bài tập đứng và sàn.",
                "specs": "Dày 6 mm · Bề mặt bám · Có dây cuộn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-054.svg",
                "colors": [
                        "Tím",
                        "Xanh lá",
                        "Đen"
                ]
        },
        {
                "id": 55,
                "name": "Cặp gạch Yoga hỗ trợ tư thế",
                "category": "Dụng cụ tập luyện",
                "sport": "Yoga & Pilates",
                "brand": "SportStore",
                "price": 180000,
                "salePrice": 0,
                "stock": 20,
                "sizes": [
                        "Cặp 2 viên"
                ],
                "image": "https://static.wixstatic.com/media/a9e98c_f4e2f5e0c8da4cef8d0db97935315f45~mv2.jpg/v1/fill/w_1500%2Ch_1124%2Cal_c%2Cq_85/91RkCkmyCTL._AC_SL1500_.jpg",
                "description": "Gạch yoga giúp điều chỉnh độ cao trong các tư thế kéo giãn.",
                "specs": "Cặp 2 viên · Bọt EVA · Cạnh bo tròn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-055.svg",
                "colors": [
                        "Tím",
                        "Xanh lá",
                        "Đen"
                ]
        },
        {
                "id": 56,
                "name": "Vòng Pilates hỗ trợ tập core",
                "category": "Dụng cụ tập luyện",
                "sport": "Yoga & Pilates",
                "brand": "SportStore",
                "price": 290000,
                "salePrice": 0,
                "stock": 12,
                "sizes": [
                        "38 cm"
                ],
                "image": "https://moveactive.com.au/cdn/shop/files/B632024.09.26MOVEACTIVE_7051.jpg?v=1774843353&width=1665",
                "description": "Vòng tập Pilates có đệm hai bên cho các bài tập thân và chân.",
                "specs": "Đường kính 38 cm · Tay cầm có đệm",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-056.svg",
                "colors": [
                        "Tím",
                        "Xanh lá",
                        "Đen"
                ]
        },
        {
                "id": 57,
                "name": "Dây kéo giãn Yoga đa mức",
                "category": "Dụng cụ tập luyện",
                "sport": "Yoga & Pilates",
                "brand": "SportStore",
                "price": 115000,
                "salePrice": 0,
                "stock": 25,
                "sizes": [
                        "One size"
                ],
                "image": "https://www.gosupps.com/media/catalog/product/cache/25/image/1500x/040ec09b1e35df139433887a97daa66f/8/1/81LokKGFQSL._AC_SL1500_.jpg",
                "description": "Dây kéo giãn có vòng hỗ trợ các bài tập linh hoạt và phục hồi.",
                "specs": "Vải dệt · Nhiều vòng cầm · Dài 180 cm",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-057.svg",
                "colors": [
                        "Tím",
                        "Xanh lá",
                        "Đen"
                ]
        },
        {
                "id": 58,
                "name": "Balo thể thao đa năng 25L",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "SportStore",
                "price": 590000,
                "salePrice": 0,
                "stock": 13,
                "sizes": [
                        "25 L"
                ],
                "image": "https://contents.mediadecathlon.com/p2064988/k%24cc2209222e54cd764109244d37482245/sq/plecak-sportowy-kipsta-urban-25-l.jpg?f=800x0&format=auto",
                "description": "Balo có nhiều ngăn để mang đồ tập và vật dụng cá nhân.",
                "specs": "25 L · Ngăn chính khóa kéo · Quai vai đệm",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-058.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 59,
                "name": "Khăn thể thao microfiber",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "SportStore",
                "price": 120000,
                "salePrice": 0,
                "stock": 30,
                "sizes": [
                        "40 × 80 cm"
                ],
                "image": "https://down-ph.img.susercontent.com/file/ph-11134201-7qul0-lexr7s6htg5q66",
                "description": "Khăn nhẹ, gọn để mang theo khi tập luyện.",
                "specs": "Microfiber · 40 × 80 cm · Có túi lưới",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-059.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 60,
                "name": "Bình nước thể thao Sprint 750ml",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "SportStore",
                "price": 175000,
                "salePrice": 0,
                "stock": 32,
                "sizes": [
                        "750 ml"
                ],
                "image": "https://media.cdnws.com/_i/61145/8863/2152/66/sporti-062744-bouteille-750ml-blanc-sgequipement-sg-equipement.png",
                "description": "Bình nước thể thao nắp bật để dùng khi tập luyện và di chuyển.",
                "specs": "750 ml · Nắp bật · Quai xách",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-060.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 61,
                "name": "Túi duffel tập luyện 35L",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "SportStore",
                "price": 650000,
                "salePrice": 0,
                "stock": 9,
                "sizes": [
                        "35 L"
                ],
                "image": "https://prd-sfcc.ogio.com/dw/image/v2/AADH_PRD/on/demandware.static/-/Sites-CGI-ItemMaster/en_US/v1784069180648/sits/ogio-bags-duffel-2021-fitness-35l/ogio-bags-duffel-2021-fitness-35l_1___1.png?bgcolor=F7F7F7&q=90&sfrm=png&sw=3000",
                "description": "Túi duffel rộng có ngăn riêng để sắp xếp quần áo và phụ kiện tập.",
                "specs": "35 L · Quai xách và dây đeo vai · Ngăn hông",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-061.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 62,
                "name": "Bộ vớ thể thao đa môn 3 đôi",
                "category": "Phụ kiện",
                "sport": "Đa môn",
                "brand": "SportStore",
                "price": 155000,
                "salePrice": 0,
                "stock": 21,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "image": "https://underarmour.scene7.com/is/image/Underarmour/1386249-001_PACK_SL?bgc=f0f0f0&hei=500&op_usm=1.75%2C0.3%2C2%2C0&qlt=85&wid=400",
                "description": "Bộ vớ co giãn dùng cho hoạt động thể thao hằng ngày.",
                "specs": "3 đôi · Cổ vừa · Vải co giãn",
                "active": true,
                "unit": "Cái",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-062.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 63,
                "name": "Áo bóng đá ProVent thoáng khí",
                "category": "Quần áo thể thao",
                "sport": "Bóng đá",
                "price": 390000,
                "stock": 28,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "unit": "Cái",
                "description": "Áo bóng đá lưới thoáng khí, phom vận động cho các buổi tập trên sân.",
                "specs": "Vải polyester · Tay ngắn · Thoát ẩm nhanh",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.kelme.store/cdn/shop/files/4012a.jpg?v=1767848515",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-063.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 64,
                "name": "Quần short bóng đá FlexPlay",
                "category": "Quần áo thể thao",
                "sport": "Bóng đá",
                "price": 260000,
                "stock": 34,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "unit": "Cái",
                "description": "Quần short nhẹ có lưng thun co giãn, dễ di chuyển khi đá bóng.",
                "specs": "Vải nhẹ · Lưng thun · Túi hai bên",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.taylorsoccer.ca/cdn/shop/files/AURORA_DV9742-010_PHSFM001-2000.jpg?v=1706134936",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-064.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 65,
                "name": "Bóng futsal kiểm soát Pro 4",
                "category": "Dụng cụ tập luyện",
                "sport": "Futsal",
                "price": 490000,
                "stock": 16,
                "sizes": [
                        "Size 4"
                ],
                "unit": "Quả",
                "description": "Bóng futsal size 4 có độ nảy thấp để kiểm soát tốt trên sân trong nhà.",
                "specs": "Size 4 · Độ nảy thấp · Bề mặt PU",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://kvnsport.ru/static/img/product/FB52407.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-065.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 66,
                "name": "Găng tay thủ môn bám dính GripMax",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "price": 590000,
                "stock": 12,
                "sizes": [
                        "8",
                        "9",
                        "10"
                ],
                "unit": "Đôi",
                "description": "Găng thủ môn có lòng bàn tay phủ cao su tăng độ bám khi bắt bóng.",
                "specs": "Lòng găng latex · Cổ tay dán · Cặp trái phải",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://static-01.daraz.com.np/p/ca6fa43877de6e65fd7fa8f5db882d69.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-066.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 67,
                "name": "Bảo vệ ống đồng bóng đá AirShield",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "price": 190000,
                "stock": 25,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "unit": "Cặp",
                "description": "Cặp ốp ống đồng nhẹ có đệm lót mềm cho buổi tập bóng đá.",
                "specs": "Vỏ nhựa · Đệm EVA · Dây cố định",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://topgearathletics.com/cdn/shop/files/02936916765_1_1200x1200.jpg?v=1695312372",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-067.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 68,
                "name": "Vớ bóng đá cổ cao MatchDay",
                "category": "Phụ kiện",
                "sport": "Bóng đá",
                "price": 120000,
                "stock": 40,
                "sizes": [
                        "S",
                        "M",
                        "L"
                ],
                "unit": "Đôi",
                "description": "Vớ cổ cao co giãn giúp cố định ống đồng khi thi đấu.",
                "specs": "Cổ cao · Gót và mũi gia cố · Co giãn",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://t1tan.com/cdn/shop/files/Football_Socks_yellow_1.jpg?v=1729766407",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-068.svg",
                "colors": [
                        "Trắng",
                        "Vàng",
                        "Đỏ"
                ]
        },
        {
                "id": 69,
                "name": "Vợt cầu lông SpeedFlex 4U",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "price": 990000,
                "stock": 14,
                "sizes": [
                        "G4",
                        "G5"
                ],
                "unit": "Cái",
                "description": "Vợt cầu lông trọng lượng nhẹ cho các pha xoay trở nhanh.",
                "specs": "4U · Khung graphite · Cân bằng",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://images.nexusapp.co/assets/7f/67/1a/189337649.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-069.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 70,
                "name": "Ống cầu lông lông vũ 12 quả",
                "category": "Dụng cụ tập luyện",
                "sport": "Cầu lông",
                "price": 320000,
                "stock": 20,
                "sizes": [
                        "12 quả"
                ],
                "unit": "Ống",
                "description": "Cầu lông lông vũ có quỹ đạo ổn định cho buổi tập và thi đấu phong trào.",
                "specs": "12 quả · Lông vũ · Đế cork",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.bjcyzg.com/images/202511/goods_img/104812_P_1763433799866.png",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-070.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 71,
                "name": "Giày cầu lông CourtGrip Pro",
                "category": "Giày thể thao",
                "sport": "Cầu lông",
                "price": 1250000,
                "stock": 11,
                "sizes": [
                        "38",
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "unit": "Đôi",
                "description": "Giày sân trong nhà với đế bám hỗ trợ di chuyển ngang trên sân cầu lông.",
                "specs": "Đế non-marking · Thân lưới · Đệm gót",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.e1981.com/Pic/201909_b/E1981_27185216172.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-071.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 72,
                "name": "Túi đựng vợt cầu lông CourtBag 6",
                "category": "Phụ kiện",
                "sport": "Cầu lông",
                "price": 520000,
                "stock": 10,
                "sizes": [
                        "6 vợt"
                ],
                "unit": "Cái",
                "description": "Túi có ngăn đựng vợt và ngăn phụ cho quần áo, phụ kiện.",
                "specs": "Ngăn vợt giữ nhiệt · Quai đeo vai · Ngăn phụ",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.windsorracket.co.jp/img/goods/L/bag2402r-472-p.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-072.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 73,
                "name": "Giày chạy địa hình TrailGrip 2",
                "category": "Giày thể thao",
                "sport": "Chạy bộ",
                "price": 1790000,
                "stock": 13,
                "sizes": [
                        "38",
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "unit": "Đôi",
                "description": "Giày chạy địa hình có gai đế bám đường mòn và thân lưới thoáng.",
                "specs": "Đế gai cao su · Mũi gia cố · Thân mesh",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://assets.adidas.com/images/w_1080%2Ch_1080%2Cf_auto%2Cq_auto%3Asensitive%2Cfl_lossy/61d43e21297844748f1b9c8cc2c728de_9366/Terrex_Agravic_Speed_2_Trailrunningschoenen_Oranje_JR9102_01_00_standard.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-073.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xám"
                ]
        },
        {
                "id": 74,
                "name": "Áo khoác chạy bộ WindLite",
                "category": "Quần áo thể thao",
                "sport": "Chạy bộ",
                "price": 690000,
                "stock": 15,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "unit": "Cái",
                "description": "Áo khoác gió mỏng có thể gấp gọn, phù hợp chạy ngoài trời.",
                "specs": "Vải chắn gió nhẹ · Khóa kéo · Chi tiết phản quang",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://assetmanagerpim-res.cloudinary.com/images/w_1200/b40d7a814fe049c59bceafd200c3c1f4_9366/HZ4523_01_laydown.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-074.svg",
                "colors": [
                        "Đen",
                        "Trắng",
                        "Xanh navy"
                ]
        },
        {
                "id": 75,
                "name": "Đai chạy bộ phản quang RunSafe",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "price": 210000,
                "stock": 23,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "unit": "Cái",
                "description": "Đai eo ôm gọn để mang điện thoại và chìa khóa khi chạy.",
                "specs": "Túi khóa kéo · Dây co giãn · Viền phản quang",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.mobilcovers.dk/cdn/shop/files/8018417226045-2_01c15d99-5797-4b09-885c-234e02cdfecc.jpg?v=1731674106&width=1000",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-075.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 76,
                "name": "Đồng hồ thể thao PulseTrack",
                "category": "Phụ kiện",
                "sport": "Chạy bộ",
                "price": 1390000,
                "stock": 9,
                "sizes": [
                        "One size"
                ],
                "unit": "Cái",
                "description": "Đồng hồ thể thao theo dõi thời gian và nhịp luyện tập cơ bản.",
                "specs": "Màn hình dễ đọc · Dây silicone · Chống nước sinh hoạt",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://img.ssfshop.com/cmd/LB_750x1000/src/https%3A/img.ssfshop.com/goods/TECH/24/11/19/GRH824111951679_2_ORGINL_20241119113248702.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-076.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 77,
                "name": "Thảm yoga Balance Eco 8mm",
                "category": "Dụng cụ tập luyện",
                "sport": "Yoga & Pilates",
                "price": 450000,
                "stock": 18,
                "sizes": [
                        "183 × 61 cm"
                ],
                "unit": "Tấm",
                "description": "Thảm yoga dày 8 mm có bề mặt bám cho bài tập đứng và sàn.",
                "specs": "Dày 8 mm · Bề mặt chống trượt · Có dây cuộn",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://static-01.daraz.pk/p/171fca7952150ffa9b6cbf0cca3d344d.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-077.svg",
                "colors": [
                        "Tím",
                        "Xanh lá",
                        "Đen"
                ]
        },
        {
                "id": 78,
                "name": "Bộ dây kháng lực vòng 5 mức",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "price": 230000,
                "stock": 26,
                "sizes": [
                        "5 mức lực"
                ],
                "unit": "Bộ",
                "description": "Bộ dây vòng nhiều mức lực cho bài tập chân, mông và khởi động.",
                "specs": "5 dây vải · Túi đựng · Có mức lực phân biệt",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://shop.livewellclinic.ca/cdn/shop/files/Untitleddesign.png?v=1747160239",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-078.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 79,
                "name": "Dây nhảy tốc độ vòng bi SprintX",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "price": 185000,
                "stock": 31,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "unit": "Cái",
                "description": "Dây nhảy tốc độ có tay cầm vòng bi cho bài tập cardio.",
                "specs": "Dây cáp bọc nhựa · Tay cầm chống trượt · Tùy chỉnh chiều dài",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://invincible.in/cdn/shop/files/Skipping_Rope_1000x.jpg?v=1735714981",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-079.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 80,
                "name": "Con lăn massage cơ DeepRelief 45cm",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "price": 340000,
                "stock": 16,
                "sizes": [
                        "45 cm"
                ],
                "unit": "Cái",
                "description": "Con lăn massage bề mặt vân nổi hỗ trợ thả lỏng cơ sau khi tập.",
                "specs": "Dài 45 cm · Lõi cứng · Vân nổi",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://physiosupplies.co.uk/cdn/shop/files/BP-EPP-15458-INFO_27bf6f64-41d0-4f9e-9f12-4bee5fdcec04_2048x.jpg?v=1725263509",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-080.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 81,
                "name": "Găng tay tập gym PowerGrip",
                "category": "Phụ kiện",
                "sport": "Gym & Fitness",
                "price": 240000,
                "stock": 20,
                "sizes": [
                        "S",
                        "M",
                        "L",
                        "XL"
                ],
                "unit": "Đôi",
                "description": "Găng tập tạ có đệm lòng bàn tay và quai quấn cổ tay.",
                "specs": "Lòng bàn tay có đệm · Thoáng khí · Cặp đôi",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://farabisports.co.uk/cdn/shop/products/1_38.jpg?v=1722584323&width=1400",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-081.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 82,
                "name": "Ghế tập tạ gấp gọn HomeFit",
                "category": "Dụng cụ tập luyện",
                "sport": "Gym & Fitness",
                "price": 1490000,
                "stock": 7,
                "sizes": [
                        "Gấp gọn"
                ],
                "unit": "Cái",
                "description": "Ghế tập khung thép có thể gấp để tiết kiệm diện tích tại nhà.",
                "specs": "Khung thép · Đệm mút · Tải trọng tối đa 200 kg",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://edx-wal.com/cdn/shop/files/01.jpg?v=1727255886&width=2048",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-082.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 83,
                "name": "Bình lắc protein shaker 700ml",
                "category": "Phụ kiện",
                "sport": "Gym & Fitness",
                "price": 145000,
                "stock": 29,
                "sizes": [
                        "700 ml"
                ],
                "unit": "Cái",
                "description": "Bình lắc có lưới trộn giúp pha đồ uống bổ sung sau buổi tập.",
                "specs": "700 ml · Nắp khóa · Lưới trộn tháo rời",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://cdn.redcare-pharmacie.fr/images/BE0/452/324/7/BE04523247-p1-fr.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-083.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 84,
                "name": "Bóng rổ thi đấu Indoor Pro size 7",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng rổ",
                "price": 690000,
                "stock": 17,
                "sizes": [
                        "Size 7"
                ],
                "unit": "Quả",
                "description": "Bóng rổ size 7 có rãnh sâu cho cảm giác cầm nắm chắc tay.",
                "specs": "Size 7 · Bề mặt composite · Dùng trong nhà",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://contents.mediadecathlon.com/p2942869/k%248ec6feb0da0b1b4b2f6804d7f76ef018/balon-de-basquetbol-r100-talla-7-naranjo.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-084.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 85,
                "name": "Giày bóng rổ CourtRise Mid",
                "category": "Giày thể thao",
                "sport": "Bóng rổ",
                "price": 1890000,
                "stock": 10,
                "sizes": [
                        "39",
                        "40",
                        "41",
                        "42",
                        "43"
                ],
                "unit": "Đôi",
                "description": "Giày bóng rổ cổ vừa có đệm gót và đế bám cho các pha đổi hướng.",
                "specs": "Cổ mid · Đệm gót · Đế cao su đa hướng",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://seriousplayeronly.com/cdn/shop/files/DSC02254.jpg?v=1699960105",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-085.svg",
                "colors": [
                        "Cam",
                        "Nâu",
                        "Đen"
                ]
        },
        {
                "id": 86,
                "name": "Bóng chuyền SoftTouch Pro size 5",
                "category": "Dụng cụ tập luyện",
                "sport": "Bóng chuyền",
                "price": 470000,
                "stock": 18,
                "sizes": [
                        "Size 5"
                ],
                "unit": "Quả",
                "description": "Bóng chuyền size 5 bề mặt mềm, thích hợp tập luyện trong nhà.",
                "specs": "Size 5 · Vỏ PU mềm · Van bơm tiêu chuẩn",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://m.media-amazon.com/images/I/41V8pBMbgCL._SL500_.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-086.svg",
                "colors": [
                        "Trắng",
                        "Xanh dương",
                        "Đỏ"
                ]
        },
        {
                "id": 87,
                "name": "Kính bơi AquaClear chống mờ",
                "category": "Phụ kiện",
                "sport": "Bơi lội",
                "price": 290000,
                "stock": 20,
                "sizes": [
                        "Điều chỉnh được"
                ],
                "unit": "Cái",
                "description": "Kính bơi có dây điều chỉnh và đệm silicone ôm quanh mắt.",
                "specs": "Tròng chống mờ · Dây silicone · Có hộp đựng",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.viewswim.ph/cdn/shop/products/V2000ASA-CAM.jpg?v=1650866961",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-087.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 88,
                "name": "Phao ván tập bơi Kickboard",
                "category": "Dụng cụ tập luyện",
                "sport": "Bơi lội",
                "price": 240000,
                "stock": 14,
                "sizes": [
                        "43 × 28 cm"
                ],
                "unit": "Cái",
                "description": "Ván nổi hỗ trợ người tập luyện động tác chân trong hồ bơi.",
                "specs": "EVA nổi · Cạnh bo tròn · Hai lỗ cầm",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://thelifeguardstore.com/cdn/shop/files/600707y-1_1.jpg?v=1761567099&width=1445",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-088.svg",
                "colors": [
                        "Đen",
                        "Xanh dương",
                        "Hồng"
                ]
        },
        {
                "id": 89,
                "name": "Vợt tennis Control Ace 285g",
                "category": "Dụng cụ tập luyện",
                "sport": "Tennis",
                "price": 1590000,
                "stock": 8,
                "sizes": [
                        "Grip 2",
                        "Grip 3"
                ],
                "unit": "Cái",
                "description": "Vợt tennis khung graphite composite, trọng lượng cân bằng cho người chơi phong trào.",
                "specs": "285 g · Mặt vợt 100 in² · Dây đan sẵn",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://www.directtennis.co.uk/images/Gallery1/Dun_103128-TEAM285.jpg",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-089.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        },
        {
                "id": 90,
                "name": "Bóng tennis tập luyện Extra Bounce 3 quả",
                "category": "Dụng cụ tập luyện",
                "sport": "Tennis",
                "price": 180000,
                "stock": 22,
                "sizes": [
                        "3 quả"
                ],
                "unit": "Ống",
                "description": "Bộ bóng tennis bọc nỉ có độ nảy ổn định cho các bài tập cơ bản.",
                "specs": "3 quả · Lõi cao su · Ống đựng có nắp",
                "brand": "SportStore",
                "salePrice": 0,
                "active": true,
                "image": "https://cdn.shopify.com/s/files/1/0064/8439/4039/products/3_pack_tennis_balls.jpg?v=1549875681",
                "createdAt": "",
                "updatedAt": "",
                "imageFallback": "/images/products/product-090.svg",
                "colors": [
                        "Đen",
                        "Xanh navy",
                        "Đỏ"
                ]
        }
];
    const defaultPromotions = [
        { id: 'welcome10', name: 'Ưu đãi thành viên mới', code: 'MOVE10', discount: 10, type: 'Voucher', startAt: '', endAt: '', productId: '', limit: 0, used: 0, active: true },
        { id: 'flash-run', name: 'Flash Sale giờ vàng', code: 'FLASH15', discount: 15, type: 'Flash Sale', startAt: '', endAt: '', productId: '4', limit: 20, used: 0, active: true }
    ];
    const defaultCategories = ['Quần áo thể thao', 'Giày thể thao', 'Dụng cụ tập luyện', 'Phụ kiện'];

    function readArray(key, fallback) {
        const value = localStorage.getItem(key);
        if (value === null) return fallback;
        const parsed = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new Error(`Dữ liệu ${key} trong trình duyệt không hợp lệ.`);
        return parsed;
    }

    function readProducts() {
        const stored = readArray(productKey, null);
        if (!stored) {
            const initial = catalog.map(product => ({ ...product, sizes: [...product.sizes], active: true }));
            localStorage.setItem(productKey, JSON.stringify(initial));
            localStorage.setItem('sportstoreCatalogVersion', '6');
            return initial;
        }
        if (localStorage.getItem('sportstoreCatalogVersion') !== '6') {
            const byId = new Map(stored.map(product => [String(product.id), product]));
            const migrated = catalog.map(product => {
                const saved = byId.get(String(product.id));
                const savedImage = saved?.image;
                return {
                    ...product,
                    ...saved,
                    sizes: saved?.sizes || [...product.sizes],
                    image: typeof savedImage === 'string' && !/^\/images\/products\/product-\d{3}\.svg$/.test(savedImage) ? savedImage : product.image
                };
            })
                .concat(stored.filter(product => !catalog.some(item => String(item.id) === String(product.id))));
            localStorage.setItem(productKey, JSON.stringify(migrated));
            localStorage.setItem('sportstoreCatalogVersion', '6');
            return migrated;
        }
        return stored;
    }

    function saveProducts(products) {
        localStorage.setItem(productKey, JSON.stringify(products));
        window.dispatchEvent(new CustomEvent('sportstore:data-change', { detail: { type: 'products' } }));
    }

    function readPromotions() {
        return readArray(promotionKey, defaultPromotions).map(promotion => ({ active: true, used: 0, limit: 0, ...promotion }));
    }

    function savePromotions(promotions) {
        localStorage.setItem(promotionKey, JSON.stringify(promotions));
        window.dispatchEvent(new CustomEvent('sportstore:data-change', { detail: { type: 'promotions' } }));
    }

    function readCategories() {
        return readArray(categoryKey, defaultCategories.map((name, index) => ({ id: index + 1, name, active: true })))
            .map((category, index) => typeof category === 'string' ? { id: index + 1, name: category, active: true } : { active: true, ...category });
    }

    function saveCategories(categories) {
        localStorage.setItem(categoryKey, JSON.stringify(categories));
        window.dispatchEvent(new CustomEvent('sportstore:data-change', { detail: { type: 'categories' } }));
    }

    function readOrders() { return readArray('sportstoreOrders', []); }
    function saveOrders(orders) { localStorage.setItem('sportstoreOrders', JSON.stringify(orders)); }
    function currency(value) { return `${Number(value || 0).toLocaleString('vi-VN')}đ`; }
    function getProduct(id) { return readProducts().find(product => String(product.id) === String(id)); }
    function isPromotionAvailable(promotion) {
        const now = Date.now();
        const starts = !promotion.startAt || new Date(promotion.startAt).getTime() <= now;
        const ends = !promotion.endAt || new Date(promotion.endAt).getTime() >= now;
        const available = !promotion.limit || promotion.used < promotion.limit;
        return promotion.active && starts && ends && available;
    }
    function getFlashSale(productId, quantity = 1) {
        const product = getProduct(productId);
        if (!product) return undefined;
        return readPromotions().find(promotion =>
            promotion.type === 'Flash Sale'
            && ((promotion.productId && String(promotion.productId) === String(productId))
                || (promotion.category && String(promotion.category).trim().toLocaleLowerCase('vi') === String(product.category || '').trim().toLocaleLowerCase('vi')))
            && isPromotionAvailable(promotion)
            && (!Number(promotion.limit || 0) || Number(promotion.limit) - Number(promotion.used || 0) >= Number(quantity || 1))
        );
    }
    function getDiscountedPrice(product, quantity = 1) {
        const flashSale = getFlashSale(product.id, quantity);
        if (flashSale) return Math.round(product.price * (100 - flashSale.discount) / 100);
        const serverPrice = Number(product.currentPrice);
        if (Number(quantity || 1) === 1 && Number.isFinite(serverPrice)
            && serverPrice > 0 && serverPrice < Number(product.price)) return serverPrice;
        return product.salePrice > 0 && product.salePrice < product.price ? product.salePrice : product.price;
    }
    function getPromotion(code) {
        return readPromotions().find(promotion => {
            if (promotion.type === 'Flash Sale') return false;
            return isPromotionAvailable(promotion)
                && promotion.code.toUpperCase() === code.trim().toUpperCase();
        });
    }

    window.SportStore = { catalog, defaultPromotions, readArray, readProducts, saveProducts, readPromotions, savePromotions, readCategories, saveCategories, readOrders, saveOrders, currency, getProduct, isPromotionAvailable, getFlashSale, getDiscountedPrice, getPromotion };
}());
