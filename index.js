const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- MAGLUMATLAR ---
let kullanicilar = [];
let aktifKullanici = null; 

let gonderiler = [
    {
        id: 1,
        baslik: "TmSport Mövsüme Örän Güýçli Başlady!",
        gorselUrl: "https://picsum.photos/800/600",
        icerik: "Mövsümiň ilkinji oýunlarynda gyzgalaňly pursatlar yzda galdy. Toparymyz görkezen ajaýyp oýny bilen janköýerleriň göwnünden tapmagy başardy.",
        izleyenler: [], 
        begenenler: [],  
        yorumlar: [{ id: 1, yazan: "Admin", metin: "Ilkinji teswir!", tarih: new Date() }]
    }
];

// Ulanyjy Ulgama Girmegi
app.post('/api/giris', (req, res) => {
    const { kullaniciAdi, eposta, sifre } = req.body;
    if (!kullaniciAdi || !eposta || !sifre) {
        return res.status(400).json({ hata: "Ähli meýdançalary doldurmak hökmandyr!" });
    }

    let kullanici = kullanicilar.find(k => k.eposta === eposta);
    if (!kullanici) {
        kullanici = { id: kullanicilar.length + 1, kullaniciAdi, eposta };
        kullanicilar.push(kullanici);
    }

    aktifKullanici = kullanici; 
    res.json({ mesaj: "Ulgama girildi!", kullanici });
});

app.get('/api/aktif-kullanici', (req, res) => res.json(aktifKullanici));
app.get('/api/kullanicilar', (req, res) => res.json(kullanicilar));

// Admin Täze Habar Goşmagy
app.post('/api/gonderiler', (req, res) => {
    const { baslik, gorselUrl, icerik } = req.body;
    if (!baslik || !gorselUrl || !icerik) {
        return res.status(400).json({ hata: "Ähli meýdançalary doldurmak hökmandyr!" });
    }

    const yeniHaber = {
        id: gonderiler.length > 0 ? gonderiler[gonderiler.length - 1].id + 1 : 1,
        baslik,
        gorselUrl,
        icerik,
        izleyenler: [],
        begenenler: [],
        yorumlar: []
    };
    gonderiler.push(yeniHaber);
    res.status(201).json({ mesaj: "Habar çap edildi!", haber: yeniHaber });
});

// Admin Habar Öçürmegi
app.delete('/api/gonderiler/:id', (req, res) => {
    const hId = parseInt(req.params.id);
    const index = gonderiler.findIndex(g => g.id === hId);
    if (index === -1) return res.status(404).json({ hata: "Habar tapylmady!" });
    gonderiler.splice(index, 1);
    res.json({ mesaj: "Habar üstünlikli öçürildi!" });
});

// Ähli Habarlary Sanaw Etmek
app.get('/api/gonderiler', (req, res) => {
    const hamHaberler = gonderiler.map(g => ({
        ...g,
        izlenmeSayisi: g.izleyenler.length,
        begeniSayisi: g.begenenler.length
    }));
    res.json(hamHaberler);
});

// Habary Okamak
app.post('/api/gonderiler/:id/izle', (req, res) => {
    if (!aktifKullanici) return res.status(401).json({ hata: "Ilki ulgama giriň!" });
    const gonderi = gonderiler.find(g => g.id === parseInt(req.params.id));
    if (!gonderi) return res.status(404).json({ hata: "Habar tapylmady!" });

    if (!gonderi.izleyenler.includes(aktifKullanici.id)) {
        gonderi.izleyenler.push(aktifKullanici.id);
    }
    res.json(gonderi);
});

// Halamak (Like)
app.post('/api/gonderiler/:id/begen', (req, res) => {
    if (!aktifKullanici) return res.status(401).json({ hata: "Ilki ulgama giriň!" });
    const gonderi = gonderiler.find(g => g.id === parseInt(req.params.id));
    if (!gonderi) return res.status(404).json({ hata: "Habar tapylmady!" });

    if (!gonderi.begenenler.includes(aktifKullanici.id)) {
        gonderi.begenenler.push(aktifKullanici.id);
        return res.json({ mesaj: "Halanyldy!" });
    } else {
        return res.status(400).json({ hata: "Siz bu habary eýýäm haladyňyz!" });
    }
});

// Teswir Ýazmak
app.post('/api/gonderiler/:id/yorum', (req, res) => {
    if (!aktifKullanici) return res.status(401).json({ hata: "Ilki ulgama giriň!" });
    const { yorumMetni } = req.body;
    const gonderi = gonderiler.find(g => g.id === parseInt(req.params.id));
    if (!yorumMetni) return res.status(400).json({ hata: "Teswir boş bolmaly däl!" });

    const yeniYorum = {
        id: gonderi.yorumlar.length > 0 ? gonderi.yorumlar[gonderi.yorumlar.length - 1].id + 1 : 1,
        yazan: aktifKullanici.kullaniciAdi,
        metin: yorumMetni,
        tarih: new Date()
    };
    gonderi.yorumlar.push(yeniYorum);
    res.status(201).json(gonderi);
});

// Admin Teswir Öçürmegi
app.delete('/api/gonderiler/:hId/yorum/:yId', (req, res) => {
    const hId = parseInt(req.params.hId);
    const yId = parseInt(req.params.yId);
    const gonderi = gonderiler.find(g => g.id === hId);
    if (!gonderi) return res.status(404).json({ hata: "Habar tapylmady!" });
    const yIndex = gonderi.yorumlar.findIndex(y => y.id === yId);
    if (yIndex === -1) return res.status(404).json({ hata: "Teswir tapylmady!" });
    gonderi.yorumlar.splice(yIndex, 1);
    res.json({ mesaj: "Teswir üstünlikli öçürildi!" });
});

// ONLAÝN PORT SAZLAMASY (CRITICAL FOR RENDER)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API Serweri ${PORT} portunda global işläp başlady!`));

