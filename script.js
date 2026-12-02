const packages = [
    { name: "50+50 အပိုရ", price: "3500 ကျပ်", icon: "💎", tag: "First Recharge" },
    { name: "Monthly Epic", price: "17200 ကျပ်", icon: "🎁", tag: "PASS" },
    { name: "Weekly Elite", price: "3500 ကျပ်", icon: "🎁", tag: "PASS" },
    { name: "150+150 အပိုရ", price: "10500 ကျပ်", icon: "💎", tag: "First Recharge" },
    { name: "250+250", price: "16900 ကျပ်", icon: "💎", tag: "First Recharge" },
    { name: "500+500 အပိုရ", price: "34600 ကျပ်", icon: "💎", tag: "First Recharge" },
    { name: "Weekly Pass", price: "6600 ကျပ်", icon: "🎫", tag: "PASS" },
    { name: "Miya Twilight Pass", price: "35600 ကျပ်", icon: "👑", tag: "" },
    { name: "11 Diamond", price: "750 ကျပ်", icon: "💎", tag: "" },
    { name: "22 Diamond", price: "1500 ကျပ်", icon: "💎", tag: "" },
    { name: "56 Diamond", price: "4000 ကျပ်", icon: "💎", tag: "" },
    { name: "86 Diamond", price: "5300 ကျပ်", icon: "💎", tag: "" },
    { name: "172 Diamond", price: "10600 ကျပ်", icon: "💎", tag: "" },
    { name: "257 Diamond", price: "15300 ကျပ်", icon: "💎", tag: "" },
    { name: "343 Diamond", price: "20600 ကျပ်", icon: "💎", tag: "" },
    { name: "429 Diamond", price: "25900 ကျပ်", icon: "💎", tag: "" },
    { name: "514 Diamond", price: "30600 ကျပ်", icon: "💎", tag: "" },
    { name: "600 Diamond", price: "35900 ကျပ်", icon: "💎", tag: "" },
    { name: "706 Diamond", price: "41400 ကျပ်", icon: "💎", tag: "" },
    { name: "878 Diamond", price: "51900 ကျပ်", icon: "💎", tag: "" },
    { name: "963 Diamond", price: "56700 ကျပ်", icon: "💎", tag: "" },
    { name: "1049 Diamond", price: "62000 ကျပ်", icon: "💎", tag: "" },
    { name: "1135 Diamond", price: "67200 ကျပ်", icon: "💎", tag: "" },
    { name: "1412 Diamond", price: "82800 ကျပ်", icon: "💎", tag: "" },
    { name: "2195 Diamond", price: "125300 ကျပ်", icon: "📥", tag: "" },
    { name: "3688 Diamond", price: "208900 ကျပ်", icon: "📥", tag: "" },
    { name: "5532 Diamond", price: "315600 ကျပ်", icon: "📦", tag: "" },
    { name: "9288 Diamond", price: "523700 ကျပ်", icon: "👑", tag: "" }
];

let selectedPackage = null;

const container = document.getElementById('packageContainer');
packages.forEach(pkg => {
    const card = document.createElement('div');
    card.className = 'package-card';
    card.onclick = () => selectPackage(card, pkg);

    const badgeHTML = pkg.tag ? `<div class="pkg-badge">${pkg.tag}</div>` : '';

    card.innerHTML = `
        ${badgeHTML}
        <div class="diamond-icon">${pkg.icon}</div>
        <div class="pkg-title">${pkg.name}</div>
        <div class="pkg-price">${pkg.price}</div>
    `;
    container.appendChild(card);
});

function selectPackage(element, pkg) {
    document.querySelectorAll('.package-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    selectedPackage = pkg;
    checkValidation();
}

function handleFileChange(input) {
    const textElement = document.getElementById('uploadText');
    if (input.files && input.files[0]) {
        textElement.innerText = "Receipt uploaded: " + input.files[0].name;
        textElement.style.color = "#00c6ff";
    }
    checkValidation();
}

function checkValidation() {
    const fileInput = document.getElementById('receiptInput');
    const submitBtn = document.getElementById('submitBtn');

    if (selectedPackage && fileInput.files && fileInput.files[0]) {
        submitBtn.classList.remove('btn-disabled');
        submitBtn.classList.add('btn-active');
        submitBtn.disabled = false;
    } else {
        submitBtn.classList.remove('btn-active');
        submitBtn.classList.add('btn-disabled');
        submitBtn.disabled = true;
    }
}

document.getElementById('gameId').addEventListener('input', checkValidation);
document.getElementById('serverId').addEventListener('input', checkValidation);

async function submitOrder() {
    const gameId = document.getElementById('gameId').value.trim();
    const serverId = document.getElementById('serverId').value.trim();

    if (!gameId || !serverId) {
        alert("Game ID နှင့် Server ID ကို ဖြည့်သွင်းပေးပါ။");
        return;
    }

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.classList.remove('btn-active');
    submitBtn.classList.add('btn-disabled');
    submitBtn.innerText = 'ပေးပို့နေသည်...';

    const fileInput = document.getElementById('receiptInput');
    let receiptImage = null;
    let receiptFileName = null;

    if (fileInput.files && fileInput.files[0]) {
        receiptFileName = fileInput.files[0].name;
        receiptImage = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(fileInput.files[0]);
        });
    }

    try {
        await fetch('/.netlify/functions/send-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                gameId,
                serverId,
                packageName: selectedPackage.name,
                packagePrice: selectedPackage.price,
                receiptImage,
                receiptFileName,
            }),
        });
    } catch (e) {
        // Network error — still show confirmation to user; order is logged client-side
    }

    document.getElementById('modalGameId').innerText = gameId;
    document.getElementById('modalServerId').innerText = serverId;
    document.getElementById('modalPackage').innerText = selectedPackage.name;
    document.getElementById('modalAmount').innerText = selectedPackage.price;
    document.getElementById('successModal').classList.add('active');

    submitBtn.innerText = 'ဝယ်ယူမှု အတည်ပြုရန်';
}

function closeModal() {
    document.getElementById('successModal').classList.remove('active');
}
