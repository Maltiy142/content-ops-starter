// 1. إدارة البيانات واسترجاعها من المتصفح
let orders = JSON.parse(localStorage.getItem('bazi_track_db')) || [];

// 2. تشغيل النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    renderUI(orders);
});

/**
 * دالة إضافة سجل جديد
 */
function addRow() {
    const d = document.getElementById('dateInput').value;
    const n = document.getElementById('customerName').value;
    const q = document.getElementById('quantity').value;
    const t = document.getElementById('installType').value;
     const table = document.getElementById("ordersTable");
    if (!d || !n || !q) {
        alert("يرجى إكمال البيانات الأساسية (التاريخ، الاسم، العدد)");
        return;
    }
         const row = table.insertRow();
              const cell1 = row.insertCell(0);
              const cell2 = row.insertCell(1);
              const cell3 = row.insertCell(2);

    const newEntry = {
        id: Date.now(),
        date: d,
        name: n.trim(),
        qty: parseInt(q),
        type: t || "عام",
        status: 'pending'
    };

    orders.push(newEntry);
    saveAndRefresh();
    
    // تفريغ الحقول
    document.getElementById('customerName').value = '';
    document.getElementById('quantity').value = '';
    document.getElementById('installType').value = '';
}

/**
 * محرك العرض - ترتيب تصاعدي (الأقدم أولاً)
 */
function renderUI(data) {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    // التصحيح: ترتيب تصاعدي مع إغلاق كافة الأقواس بدقة
    const sorted = [...data].sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });

    let totalQty = 0, comp = 0, pend = 0;

    sorted.forEach(item => {
        totalQty += item.qty;
        item.status === 'completed' ? comp++ : pend++;
        

        const row = `

            <tr class="${item.status === 'completed' ? 'row-completed' : ''}">
                <td>${item.date}</td>
                <td><strong>${item.name}</strong></td>
                <td>${item.qty}</td>
                <td>${item.type}</td>
                <td>
                    <span class="badge ${item.status}">
                        ${item.status === 'completed' ? '✅ مكتملة' : '⏳ قيد التنفيذ'}
                    </span>
                </td>
                <td>
                    <button onclick="editEntry(${item.id})" class="btn-edit" title="تعديل">📝</button>
                    <button onclick="toggleStatus(${item.id})" class="btn-toggle">🔄</button>
                    <button onclick="deleteEntry(${item.id})" class="btn-delete">🗑️</button>

                </td>
            </tr>`;
        tbody.insertAdjacentHTML('beforeend', row);
    });

    // تحديث الإحصائيات
    document.getElementById('totalCount').innerText = orders.length;
    document.getElementById('subTotalQty').innerText = totalQty;
    document.getElementById('completedCount').innerText = comp;
    document.getElementById('pendingCount').innerText = pend;
}

function toggleStatus(id) {
    orders = orders.map(o => o.id === id ? { ...o, status: o.status === 'completed' ? 'pending' : 'completed' } : o);
    saveAndRefresh();
}

function deleteEntry(id) {
    if (confirm("هل تريد حذف السجل؟")) {
        orders = orders.filter(o => o.id !== id);
        saveAndRefresh();
    }
}

function filterTable() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    renderUI(orders.filter(o => o.name.toLowerCase().includes(term)));
}

function saveAndRefresh() {
    localStorage.setItem('bazi_track_db', JSON.stringify(orders));
    renderUI(orders);
}

function exportToExcel() {
    if (orders.length === 0) return alert("لا توجد بيانات!");
    const ws = XLSX.utils.json_to_sheet(orders);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التركيبات");
    XLSX.writeFile(wb, "Report.xlsx");

}
/**
 * دالة تعديل بيانات السجل
 */
function editEntry(id) {
    // 1. العثور على السجل المطلوب
    const order = orders.find(o => o.id === id);
    if (!order) return;

    // 2. طلب البيانات الجديدة من المستخدم (بشكل سريع واحترافي)
    const newName = prompt("تعديل اسم العميل:", order.name);
    const newQty = prompt("تعديل العدد:", order.qty);
    const newType = prompt("تعديل نوع التركيب:", order.type);

    // 3. التحقق من أن المستخدم لم يضغط Cancel وأن البيانات صحيحة
    if (newName !== null && newQty !== null) {
        orders = orders.map(o => {
            if (o.id === id) {
                return {
                    ...o,
                    name: newName.trim() || o.name,
                    qty: parseInt(newQty) || o.qty,
                    type: newType || o.type
                };
            }
            return o;
        });

        // 4. حفظ وتحديث الواجهة
        saveAndRefresh();
        alert("✅ تم تحديث البيانات بنجاح");
    }
}
 

     
        
