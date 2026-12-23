let staffReturnRequests = [];

async function loadStaffReturns() {
    const body = document.getElementById('staffReturnRows');
    try {
        const response = await SportApi.getStaffReturns();
        staffReturnRequests = response.returns || [];
        body.replaceChildren();
        staffReturnRequests.forEach(item => {
            const row = document.createElement('tr');
            [`${item.id} · ${item.orderId}`, item.customerName || item.customerEmail || 'Khách hàng', `${item.productName} × ${item.quantity}`, item.reason, new Date(item.createdAt).toLocaleString('vi-VN')].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            const statusCell = document.createElement('td');
            const status = document.createElement('select');
            ['Chờ xử lý', 'Đang xử lý', 'Đã chấp nhận', 'Từ chối', 'Đã hoàn tiền'].forEach(value => status.add(new Option(value, value)));
            status.value = item.status;
            statusCell.append(status);
            const noteCell = document.createElement('td');
            const note = document.createElement('input');
            note.type = 'text';
            note.maxLength = 500;
            note.value = item.staffNote || '';
            note.placeholder = 'Ghi chú cho khách';
            noteCell.append(note);
            const actionCell = document.createElement('td');
            const save = document.createElement('button');
            save.type = 'button';
            save.className = 'secondary';
            save.textContent = 'Lưu';
            save.addEventListener('click', async () => {
                save.disabled = true;
                try {
                    await SportApi.updateStaffReturn(item.id, status.value, note.value.trim());
                    await loadStaffReturns();
                } catch (error) {
                    window.alert(error.message || 'Không thể cập nhật yêu cầu.');
                    save.disabled = false;
                }
            });
            actionCell.append(save);
            row.append(statusCell, noteCell, actionCell);
            body.append(row);
        });
        document.getElementById('staffReturnsEmpty').hidden = staffReturnRequests.length > 0;
    } catch (error) {
        document.getElementById('staffReturnsEmpty').hidden = false;
        document.getElementById('staffReturnsEmpty').textContent = error.message || 'Không tải được yêu cầu đổi trả.';
    }
}

document.addEventListener('DOMContentLoaded', loadStaffReturns);
