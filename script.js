/** --- 視圖切換 --- */
function switchView(viewId) {
    document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.demo-nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('view-' + viewId).classList.add('active');
    
    const targetBtn = document.getElementById('btn-' + viewId);
    if (targetBtn) targetBtn.classList.add('active');
}

/** --- 彈窗資料與系統 --- */
const modalContentMap = {
    'status_connect': { title: '連線狀態', body: '<p>目前透過藍牙 5.0 連接</p><p>訊號強度：<strong style="color:var(--success-green)">極佳 (-45dBm)</strong></p><p>傳輸延遲：12ms</p>' },
    'status_battery': { title: '電池詳細資訊', body: '<p>主電池健康度：98%</p><p>電芯 1：3.82V</p><p>電芯 2：3.81V</p><p>預估剩餘飛行時間：42 分鐘</p>' },
    'settings_link': { title: '連線設定', body: '<p>設備 MAC 位址：00:1A:7D:DA:71:13</p><button class="btn-danger" onclick="closeModal(); showToast(\'已中斷連線\')">中斷連線</button>' },
    'settings_power': { title: '電源管理', body: '<p>目前放電功率：14.2W</p><p>電池溫度：32°C</p>' },
    'status_gps': { title: 'GPS 狀態', body: '<p>目前鎖定 18 顆衛星<br>定位精度：0.5 公尺</p>' },
    'sys_settings': { title: '系統設定', body: '<p>同步至雲端：開啟</p><p>儲存空間：已用 2.4GB / 32GB</p>' },
    'filter_date': { title: '選擇日期範圍', body: '<input type="date" class="date-picker" value="2026-06-01"> 至 <input type="date" class="date-picker" value="2026-06-15">' },
    'filter_adv': { title: '進階篩選', body: '<p><input type="checkbox" checked> 顯示航線任務</p><p><input type="checkbox" checked> 顯示巡邏任務</p>' }
};

function openAppModal(key) {
    const content = modalContentMap[key];
    if (content) {
        showModal(content.title, content.body);
    }
}

function showModal(title, htmlContent) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-body').innerHTML = htmlContent;
    document.getElementById('app-modal').classList.add('active');
}

function closeModal() {
    document.getElementById('app-modal').classList.remove('active');
}

function showToast(message) {
    const toast = document.getElementById('app-toast');
    toast.innerText = message;
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 2500);
}

/** --- 飛行數據模擬 --- */
let totalFlightSeconds = 1144; // 起始錨定時間：00:19:04
let currentBatteryLevel = 85;

setInterval(() => {
    totalFlightSeconds++;
    let hours = String(Math.floor(totalFlightSeconds / 3600)).padStart(2, '0');
    let minutes = String(Math.floor((totalFlightSeconds % 3600) / 60)).padStart(2, '0');
    let seconds = String(totalFlightSeconds % 60).padStart(2, '0');
    document.querySelectorAll('.sim-time').forEach(el => el.innerText = `${hours}:${minutes}:${seconds}`);
}, 1000);

setInterval(() => {
    let dynamicAlt = Math.floor(Math.random() * 5) + 58; 
    let dynamicSpeed = Math.floor(Math.random() * 5) + 14; 
    let dynamicDist = (2.3 + (totalFlightSeconds - 1144) * 0.001).toFixed(2);
    
    if(document.getElementById('sim-alt')) document.getElementById('sim-alt').innerText = dynamicAlt;
    if(document.getElementById('sim-speed')) document.getElementById('sim-speed').innerText = dynamicSpeed;
    if(document.getElementById('sim-dist')) document.getElementById('sim-dist').innerText = dynamicDist;

    if (totalFlightSeconds % 60 === 0 && currentBatteryLevel > 0) {
        currentBatteryLevel--;
        document.querySelectorAll('.sim-battery').forEach(el => el.innerText = currentBatteryLevel);
    }
}, 3000);

/** --- 任務紀錄作動邏輯 --- */
let recordsDatabase = [
    { id: 'REC-20260620-08', date: '2026/06/20 14:30', status: 'completed', statusText: '完成', dist: '2.3 km', time: '00:18:36', type: '航線任務' },
    { id: 'REC-20260620-07', date: '2026/06/20 10:15', status: 'active', statusText: '返航', dist: '1.8 km', time: '00:12:45', type: '航線任務' },
    { id: 'REC-20260619-06', date: '2026/06/19 16:45', status: 'cancelled', statusText: '取消', dist: '0.9 km', time: '00:08:22', type: '航線任務' },
    { id: 'REC-20260618-05', date: '2026/06/18 09:00', status: 'completed', statusText: '完成', dist: '5.1 km', time: '00:45:12', type: '巡邏任務' }
];

let currentFilter = 'all';

function renderRecordsTable() {
    const tbody = document.getElementById('records-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = ''; 
    const filteredDataset = currentFilter === 'all' ? recordsDatabase : recordsDatabase.filter(data => data.status === currentFilter);

    if (filteredDataset.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:#999;">目前沒有相符的任務紀錄</td></tr>`;
        return;
    }

    filteredDataset.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="record-item-main">
                    <div class="record-icon-box"><i class="fas fa-clipboard"></i></div>
                    <div>
                        <div style="font-weight:bold; margin-bottom:3px;">${item.date}</div>
                        <div style="font-size:0.9rem; margin-bottom:3px;">${item.id.split('-')[2]} <span style="color:${item.status==='completed'?'var(--success-green)':item.status==='active'?'var(--primary-blue)':'var(--primary-red)'}; margin-left:5px;">${item.statusText}</span></div>
                        <div style="font-size:0.8rem; color:var(--text-sub)"><i class="fas fa-map-marker-alt"></i> 飛行距離: ${item.dist}</div>
                    </div>
                </div>
            </td>
            <td><i class="far fa-clock" style="color:var(--text-sub)"></i> ${item.time}</td>
            <td><i class="fas fa-drone" style="color:var(--text-sub)"></i> ${item.type}</td>
            <td><span class="badge ${item.status==='completed'?'badge-success':item.status==='active'?'badge-info':'badge-danger'}">● ${item.statusText}</span></td>
            <td style="text-align:right;">
                <button class="icon-btn" style="float:right;" onclick="showRecordOptions('${item.id}')"><i class="fas fa-ellipsis-v"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterRecords(filterType, domElement) {
    document.querySelectorAll('.records-sidebar .sidebar-item').forEach(el => el.classList.remove('active'));
    domElement.classList.add('active');
    document.getElementById('record-title').innerText = domElement.innerText;
    currentFilter = filterType;
    renderRecordsTable();
}

function showRecordOptions(recordId) {
    const html = `
        <p>確定要對任務 <strong>${recordId}</strong> 進行操作嗎？</p>
        <button class="btn-danger" style="background:#f0f0f0; color:#333; margin-bottom:10px;" onclick="closeModal(); showToast('已匯出飛行日誌')">匯出日誌</button>
        <button class="btn-danger" onclick="deleteRecord('${recordId}')">永久刪除紀錄</button>
    `;
    showModal('任務選項', html);
}

function deleteRecord(recordId) {
    recordsDatabase = recordsDatabase.filter(item => item.id !== recordId);
    closeModal();
    renderRecordsTable();
    showToast('紀錄已成功刪除');
}

function triggerRefresh(btn) {
    const icon = btn.querySelector('i');
    icon.classList.add('spin-anim');
    setTimeout(() => {
        icon.classList.remove('spin-anim');
        showToast('資料已同步至最新狀態');
    }, 1000);
}

window.addEventListener('DOMContentLoaded', renderRecordsTable);