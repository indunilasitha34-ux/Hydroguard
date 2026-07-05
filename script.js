// ==========================================
// HYDROGUARD REAL-TIME DASHBOARD CONTROLLER
// ==========================================

// ⚠️ ඉතාමත් වැදගත්: Arduino Serial Monitor එකේ පෙන්වන IP Address එක මෙතනට ඇතුලත් කරන්න.
// (උදාහරණ: "192.168.43.105" හෝ "192.168.1.100")
const ESP32_IP = "10.176.178.247"; 

// HTML Elements හඳුනා ගැනීම
const waterLevelText = document.getElementById("waterLevel");
const waterHeightText = document.getElementById("waterHeight");
const motorStatusText = document.getElementById("motorStatus");
const tankStatusText = document.getElementById("tankStatus");
const waterVisual = document.getElementById("water");
const lastUpdatedTime = document.getElementById("time");
const connectionStatus = document.getElementById("connectionStatus"); // Dashboard එකේ status indicator එකක් ඇත්නම්

// ESP32 වෙතින් දත්ත ලබාගන්නා ප්‍රධාන Function එක
async function fetchESP32Data() {
    try {
        // ESP32 Web Server එකට Request එකක් යැවීම
        const response = await fetch(`http://${ESP32_IP}/data`, {
            method: 'GET',
            mode: 'cors' // CORS දෝෂ මඟහරවා ගැනීමට
        });

        if (!response.ok) {
            throw new Error("Network response was not ok");
        }

        const data = await response.json();

        // 1. Distance (දුර) සහ ජල මට්ටම ප්‍රතිශතයක් (%) ලෙස සකස් කිරීම
        // උපකල්පනය: ටැංකියේ සම්පූර්ණ උස = 20cm (සෙන්ටිමීටර 20)
        let distance = data.distance;
        let maxTankHeight = 20; 
        
        // ජල මට්ටම ප්‍රතිශතය සෙවීමේ සූත්‍රය
        let percentage = Math.round(((maxTankHeight - distance) / maxTankHeight) * 100);

        // සීමාවන් පාලනය (0% - 100% අතර පවත්වා ගැනීමට)
        if (percentage > 100) percentage = 100;
        if (percentage < 0) percentage = 0;
        if (distance == 999) percentage = 0; // Sensor Error එකක් වුවහොත්

        // 2. UI එක මත දත්ත Display කිරීම (Update Elements)
        waterLevelText.innerHTML = percentage + "%";
        waterHeightText.innerHTML = distance + " cm";
        motorStatusText.innerHTML = data.motor;
        tankStatusText.innerHTML = data.tank;

        // 3. Water Tank Animation එක Update කිරීම
        if (waterVisual) {
            waterVisual.style.height = percentage + "%";
        }

        // 4. අවසන් වරට දත්ත යාවත්කාලීන වූ වේලාව සටහන් කිරීම
        lastUpdatedTime.innerHTML = new Date().toLocaleTimeString();

        // Connected Indicator එකක් තිබේ නම් එය පෙන්වීම
        if (connectionStatus) {
            connectionStatus.innerHTML = "Connected";
            connectionStatus.style.color = "#2ecc71";
        }

    } catch (error) {
        console.error("Error fetching data from ESP32:", error);
        
        // ESP32 එක Connect වී නොමැති නම් Dashboard එකේ පෙන්වන දේ
        if (connectionStatus) {
            connectionStatus.innerHTML = "Disconnected";
            connectionStatus.style.color = "#e74c3c";
        }
    }
}

// සෑම තත්පර 2කට වරක්ම දත්ත ස්වයංක්‍රීයව යාවත්කාලීන කිරීම (2000ms = 2 Seconds)
setInterval(fetchESP32Data, 2000);

// Website එක මුලින්ම Load වන විටත් එක පාරක් දත්ත ලබා ගැනීම
window.onload = function() {
    fetchESP32Data();
};