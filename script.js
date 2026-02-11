// 1. الإعدادات والبيانات الأساسية
let currentLang = 'fr'; 
let bins = []; // المصفوفة العالمية التي ستحوي كل السلال

const translations = {
    fr: {
        title: "Gestion des Déchets - Mostaganem",
        sidebar: "Journal d'Alertes",
        emptyBtn: "Marquer comme vidé ✅",
        statusEmpty: "Le bac est vide",
        date: "Date",
        time: "Heure",
        dir: "ltr"
    },
    ar: {
        title: "إدارة النفايات - مستغانم",
        sidebar: "سجل التنبيهات",
        emptyBtn: "تم التفريغ ✅",
        statusEmpty: "السلة فارغة",
        date: "التاريخ",
        time: "الوقت",
        dir: "rtl"
    },
    en: {
        title: "Waste Management - Mostaganem",
        sidebar: "Alert Logs",
        emptyBtn: "Mark as Emptied ✅",
        statusEmpty: "Bin is empty",
        date: "Date",
        time: "Time",
        dir: "ltr"
    }
};

const cityCenters = {
    mostaganem: [35.9331, 0.0897],
    khayr_eddine: [35.9224, 0.1331],
    sayada: [35.9382, 0.1256],
    ain_boudinar: [35.9100, 0.1833],
    ain_tedles: [35.9390, 0.3000],
    sour: [35.8833, 0.3000],
    sidi_belattar: [35.9754, 0.2338],
    oued_el_kheir: [35.9083, 0.2500],
    bouguirat: [35.8242, 0.2292],
    safsaf: [35.8167, 0.2667],
    sirat: [35.8667, 0.2500],
    souaflia: [35.8458, 0.3542],
    sidi_lakhdar: [36.1481, 0.4489],
    hadjadj: [36.1042, 0.3458],
    benabdelmalek_ramdane: [36.1242, 0.2708],
    sidi_ali: [36.1000, 0.4167],
    ouled_maallah: [36.1083, 0.5333],
    tazgait: [36.0167, 0.4667],
    mesra: [35.8567, 0.1558],
    ain_sidi_cherif: [35.8167, 0.1333],
    mansourah: [35.8333, 0.0833],
    touahria: [35.8750, 0.1833],
    achaacha: [36.2500, 0.6333],
    khadra: [36.2333, 0.5833],
    nekmaria: [36.1833, 0.6000],
    ouled_boughalem: [36.2667, 0.7000],
    hassi_mameche: [35.8833, 0.0667],
    mazagran: [35.8958, 0.0694],
    stidia: [35.8333, -0.0167],
    ain_nouissy: [35.8167, 0.0167],
    fornaka: [35.7500, -0.0167],
    el_hassiane: [35.7833, -0.0500]
};

// 2. إنشاء الخريطة
const map = L.map('map').setView([35.9331, 0.0897], 11);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);

// 3. دالة توليد البيانات (تُستدعى مرة واحدة فقط عند بداية التشغيل)
function generateInitialData() {
    const municipalities = Object.keys(cityCenters);
    let idCounter = 1;

    municipalities.forEach(mun => {
        const center = cityCenters[mun];
        for (let i = 0; i < 7; i++) {
            const randomLat = center[0] + (Math.random() - 0.5) * 0.015;
            const randomLng = center[1] + (Math.random() - 0.5) * 0.015;
            const isFull = Math.random() > 0.7; // بعض السلات ممتلئة
            
            bins.push({
                id: idCounter++,
                municipality: mun,
                name: `Bac ${mun.replace('_', ' ')} #${i + 1}`,
                lat: randomLat,
                lng: randomLng,
                isFull: isFull,
                date: isFull ? "2026-02-11" : "",
               time: isFull ? 
    `${String(Math.floor(Math.random() * 24)).padStart(2,'0')}:${String(Math.floor(Math.random() * 60)).padStart(2,'0')}` 
    : ""

            });
        }
    });
}

// 4. وظيفة الرسم الأساسية (تمسح القديم وترسم الجديد)
function drawMarkers(dataToDraw) {
    const t = translations[currentLang];
    
    // مسح الخريطة قبل الرسم
    map.eachLayer((layer) => { if (layer instanceof L.Marker) map.removeLayer(layer); });

    const logList = document.getElementById('logs');
    logList.innerHTML = '';

    dataToDraw.forEach(bin => {
        const pinColor = bin.isFull ? 'red' : 'green';
        const icon = L.divIcon({
            className: 'custom-icon',
            html: `<div class="pin ${pinColor}"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 24]
        });

        const marker = L.marker([bin.lat, bin.lng], { icon: icon }).addTo(map);

        // --- هنا الإضافة الجديدة ---
        // رابط خرائط جوجل يفتح الموقع بدقة بالاعتماد على إحداثيات السلة
        let googleMapsUrl = `https://www.google.com/maps?q=${bin.lat},${bin.lng}`;
        
        // نص الزر حسب اللغة المختارة
        let navText = currentLang === 'ar' ? '📍 التوجه إلى السلة (GPS)' : 
                     (currentLang === 'en' ? '📍 Navigate via GPS' : '📍 Navigation GPS');

        let popupHtml = `
            <div style="text-align: ${t.dir === 'rtl' ? 'right' : 'left'}; color: #333; min-width:150px;">
                <h4 style="margin-bottom:8px; border-bottom:1px solid #eee; padding-bottom:5px;">${bin.name}</h4>
                
                ${bin.isFull ? `
                    <p style="font-size:12px;"><b>${t.date}:</b> ${bin.date}</p>
                    <p style="font-size:12px;"><b>${t.time}:</b> ${bin.time}</p>
                    
                    <hr style="margin:8px 0; border:0; border-top:1px solid #eee;">
                    
                    <a href="${googleMapsUrl}" target="_blank" 
                       style="display:block; text-align:center; background:#4285F4; color:white; padding:5px; border-radius:4px; text-decoration:none; font-size:11px; margin-bottom:5px;">
                       ${navText}
                    </a>

                    <button onclick="markAsEmpty(${bin.id})" class="empty-btn" style="margin-top:0;">${t.emptyBtn}</button>
                ` : `<p style="color:green; font-size:12px;">${t.statusEmpty}</p>`}
            </div>
        `;
        // ---------------------------

        marker.bindPopup(popupHtml);

        if (bin.isFull) {
            const item = document.createElement('div');
            item.className = 'log-item';
            item.innerHTML = `<strong>${bin.name}</strong><span>${t.date}: ${bin.date} | ${t.time}: ${bin.time}</span>`;
            logList.appendChild(item);
        }
    });
    updateFullBinsCount();

}
function updateFullBinsCount() {
    const fullBins = bins.filter(bin => bin.isFull).length;
    document.getElementById("full-bins-count").innerText = fullBins;
}


// 5. وظيفة الفلترة (تستدعي drawMarkers ببيانات محددة)
function filterByMunicipality() {
    const selected = document.getElementById('municipality-select').value;
    
    if (selected === "all") {
        map.flyTo([35.9331, 0.0897], 11);
        drawMarkers(bins); // رسم كل السلات
    } else if (cityCenters[selected]) {
        map.flyTo(cityCenters[selected], 14); 
        const filteredBins = bins.filter(b => b.municipality === selected);
        drawMarkers(filteredBins); // رسم سلات البلدية المختارة فقط
    }
}

// 6. التحكم باللغة
function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = translations[lang].dir;
    updateUI();
}

function updateUI() {
    const t = translations[currentLang];
    document.getElementById('main-title').innerText = t.title;
    document.getElementById('sidebar-title').innerText = t.sidebar;
    
    // عند تحديث اللغة، نحافظ على الفلترة الحالية
    const selected = document.getElementById('municipality-select').value;
    const dataToDraw = (selected === "all") ? bins : bins.filter(b => b.municipality === selected);
    drawMarkers(dataToDraw);
}

// 7. وظيفة تفريغ السلة
window.markAsEmpty = function(id) {
    const bin = bins.find(b => b.id === id);
    if (bin) {
        bin.isFull = false;
        // تحديث الخريطة بناءً على الفلترة الحالية
        filterByMunicipality(); 
    }
};

// --- بداية التشغيل ---
generateInitialData(); // توليد 224 سلة مرة واحدة فقط
updateUI(); // رسم الواجهة