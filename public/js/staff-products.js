document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('staffProductForm').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const price = Number(data.get('price'));
        const salePrice = Number(data.get('salePrice') || 0);
        const stock = Number(data.get('stock'));
        const image = String(data.get('image')).trim();
        const message = document.getElementById('staffProductMessage');
        if (!Number.isFinite(price) || price <= 0 || salePrice < 0 || salePrice >= price || !Number.isInteger(stock) || stock < 0) {
            message.textContent = 'Kiểm tra giá bán, giá khuyến mãi và số lượng tồn kho.';
            return;
        }
        if (image && !image.startsWith('/images/') && !/^https:\/\/[\w.-]+(?:\/|$)/i.test(image)) {
            message.textContent = 'Ảnh cần dùng đường dẫn /images/ hoặc URL HTTPS hợp lệ.';
            return;
        }
        const product = {
            name: String(data.get('name')).trim(), category: String(data.get('category')).trim(),
            brand: String(data.get('brand')).trim(), sport: String(data.get('sport')).trim(),
            price, salePrice, stock, image,
            sizes: String(data.get('sizes')).split(',').map(value => value.trim()).filter(Boolean),
            colors: String(data.get('colors')).split(',').map(value => value.trim()).filter(Boolean),
            description: String(data.get('description')).trim(), specs: String(data.get('specs')).trim(), active: true
        };
        try {
            const response = await SportApi.createStaffProduct(product);
            message.textContent = `Đã thêm “${response.product.name}” vào danh mục.`;
            form.reset();
            await SportApi.refreshCatalog();
        } catch (error) {
            message.textContent = error.message || 'Không thể thêm sản phẩm.';
        }
    });
});
