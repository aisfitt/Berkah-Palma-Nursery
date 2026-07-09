import jsPDF from 'jspdf';
import logoBerkah from '../assets/logo_berkah.png';

// Ubah gambar (URL/import asset) jadi data URL base64 lewat canvas,
// karena jsPDF cuma bisa nerima base64/ImageData, bukan path/URL langsung.
function loadImageAsDataURL(url, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    let selesai = false;
    const timer = setTimeout(() => {
      if (selesai) return;
      selesai = true;
      reject(new Error('Waktu muat logo habis'));
    }, timeoutMs);

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (selesai) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        selesai = true;
        clearTimeout(timer);
        resolve(dataUrl);
      } catch (err) {
        selesai = true;
        clearTimeout(timer);
        reject(err);
      }
    };

    img.onerror = (err) => {
      if (selesai) return;
      selesai = true;
      clearTimeout(timer);
      reject(err);
    };

    img.src = url;
  });
}

const formatRupiah = (angka) => 'Rp ' + Number(angka || 0).toLocaleString('id-ID');

/**
 * Bikin & langsung download PDF nota pemesanan bibit Berkah Palma.
 *
 * @param {Object} params
 * @param {string} params.nomor        Nomor pesanan, mis. "INV-002"
 * @param {Object} params.formData     { nama, noHp, alamat }
 * @param {Object} params.produk       { nama, umur } — data varietas yang dipesan
 * @param {number} params.jumlahBibit  Jumlah pokok yang dipesan
 * @param {number} params.hargaSatuan  Harga per pokok (0 kalau belum diisi admin)
 * @param {number} params.totalHarga   jumlahBibit * hargaSatuan
 * @param {number} params.nominalDp    DP minimal (30% dari totalHarga)
 */
export async function generateNotaPdf({
  nomor,
  formData,
  produk,
  jumlahBibit,
  hargaSatuan,
  totalHarga,
  nominalDp,
  sisaBayar,
}) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;

  // Palet warna disamain sama brand di web (hijau tua, hijau terang, emas)
  const hijauTua = [41, 77, 41]; // #294D29
  const emas = [197, 168, 48]; // #C5A830
  const abuTeks = [107, 114, 128]; // gray-500
  const abuGaris = [228, 228, 228];

  // ===== HEADER: band hijau + logo + judul dokumen =====
  doc.setFillColor(...hijauTua);
  doc.rect(0, 0, pageWidth, 34, 'F');

  try {
    const logoData = await loadImageAsDataURL(logoBerkah);
    doc.addImage(logoData, 'PNG', marginX, 7, 20, 20);
  } catch (e) {
    // Kalau logo gagal dimuat (mis. offline), tetap lanjut cetak PDF tanpa logo
    // daripada gagal total.
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('BERKAH PALMA', marginX + 26, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Bibit Kelapa Sawit Unggul', marginX + 26, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('NOTA PEMESANAN', pageWidth - marginX, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
  doc.text(tanggalCetak, pageWidth - marginX, 21, { align: 'right' });

  // ===== NOMOR PESANAN + BADGE STATUS =====
  let y = 46;
  doc.setTextColor(...hijauTua);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(nomor, marginX, y);

  const statusLabel = 'PENDING';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const badgeW = doc.getTextWidth(statusLabel) + 10;
  const badgeH = 7;
  doc.setFillColor(255, 237, 213); // oranye muda, senada sama tag "Pending" di web
  doc.roundedRect(pageWidth - marginX - badgeW, y - badgeH + 1, badgeW, badgeH, 2, 2, 'F');
  doc.setTextColor(194, 120, 3);
  doc.text(statusLabel, pageWidth - marginX - badgeW / 2, y - 1.7, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...abuTeks);
  doc.text('Menunggu verifikasi DP oleh admin', marginX, y + 6);

  y += 13;
  doc.setDrawColor(...abuGaris);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 9;

  // ===== INFORMASI PELANGGAN =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...hijauTua);
  doc.text('INFORMASI PELANGGAN', marginX, y);
  y += 7;

  const labelW = 32;
  const tulisBaris = (label, value) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...abuTeks);
    doc.text(label, marginX, y);
    doc.setTextColor(30, 30, 30);
    doc.setFont('helvetica', 'bold');
    const lebar = contentWidth - labelW;
    const baris = doc.splitTextToSize(String(value || '-'), lebar);
    doc.text(baris, marginX + labelW, y);
    y += baris.length * 5 + 2;
  };
  tulisBaris('Nama', formData.nama);
  tulisBaris('No. WhatsApp', formData.noHp);
  tulisBaris('Alamat', formData.alamat);

  y += 4;

  // ===== TABEL DETAIL PESANAN =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...hijauTua);
  doc.text('DETAIL PESANAN', marginX, y);
  y += 6;

  const kolom = [
    { label: 'Varietas', w: 50 },
    { label: 'Umur', w: 25 },
    { label: 'Jumlah', w: 25 },
    { label: 'Harga/Pokok', w: 35 },
    { label: 'Subtotal', w: contentWidth - 50 - 25 - 25 - 35 },
  ];

  const baseHargaTampil = hargaSatuan > 0 ? formatRupiah(hargaSatuan) : 'Hubungi Admin';
  const totalTampil = hargaSatuan > 0 ? formatRupiah(totalHarga) : 'Hubungi Admin';

  // Header tabel
  doc.setFillColor(...hijauTua);
  doc.rect(marginX, y, contentWidth, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  let xKolom = marginX;
  kolom.forEach((k) => {
    doc.text(k.label, xKolom + 3, y + 6);
    xKolom += k.w;
  });
  y += 9;

  // Baris data
  const tinggiBaris = 12;
  doc.setDrawColor(...abuGaris);
  doc.rect(marginX, y, contentWidth, tinggiBaris);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  xKolom = marginX;
  const nilaiBaris = [produk.nama, produk.umur, `${jumlahBibit} Pokok`, baseHargaTampil, totalTampil];
  nilaiBaris.forEach((val, i) => {
    const teks = doc.splitTextToSize(String(val), kolom[i].w - 5);
    doc.text(teks, xKolom + 3, y + 7);
    if (i > 0) doc.line(xKolom, y, xKolom, y + tinggiBaris);
    xKolom += kolom[i].w;
  });
  y += tinggiBaris + 10;

  // ===== RINGKASAN TOTAL (kanan) =====
  const ringkasanW = 85;
  const ringkasanX = pageWidth - marginX - ringkasanW;

  const barisRingkasan = (label, value, opts = {}) => {
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(opts.size || 10);
    doc.setTextColor(...(opts.color || abuTeks));
    doc.text(label, ringkasanX, y);
    doc.text(String(value), pageWidth - marginX, y, { align: 'right' });
    y += opts.gap || 7;
  };

  barisRingkasan('Subtotal', totalTampil);
  if (hargaSatuan > 0) {
    barisRingkasan('DP Minimal (30%)', formatRupiah(nominalDp), { color: emas, bold: true });
    barisRingkasan('Sisa Pembayaran (Stlh DP)', formatRupiah(sisaBayar), { color: abuTeks });
  }
  doc.setDrawColor(...abuGaris);
  doc.line(ringkasanX, y - 3, pageWidth - marginX, y - 3);
  y += 2;

  const tinggiKotakDp = 14;
  doc.setFillColor(236, 243, 236);
  doc.roundedRect(ringkasanX, y, ringkasanW, tinggiKotakDp, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...hijauTua);
  doc.text('DP YANG DIBAYAR', ringkasanX + 4, y + 6);
  doc.setFontSize(13);
  doc.text(
    hargaSatuan > 0 ? formatRupiah(nominalDp) : '-',
    pageWidth - marginX - 4,
    y + 10.5,
    { align: 'right' }
  );
  y += tinggiKotakDp + 12;

  // ===== CATATAN KAKI =====
  doc.setFillColor(246, 248, 246);
  doc.roundedRect(marginX, y, contentWidth, 16, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...abuTeks);
  const catatan = doc.splitTextToSize(
    'Simpan nomor pesanan ini untuk mengecek status pesanan Anda melalui halaman "Cek Pesanan" di website kami. Pesanan akan diproses setelah pembayaran DP diverifikasi oleh admin.',
    contentWidth - 8
  );
  doc.text(catatan, marginX + 4, y + 6);

  // ===== FOOTER =====
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(...abuGaris);
  doc.line(marginX, pageHeight - 16, pageWidth - marginX, pageHeight - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(160, 160, 160);
  doc.text(
    `Dokumen dicetak otomatis oleh sistem Berkah Palma pada ${tanggalCetak} — bukan invoice pajak resmi.`,
    marginX,
    pageHeight - 10
  );

  doc.save(`Pesanan-${nomor}.pdf`);
}
