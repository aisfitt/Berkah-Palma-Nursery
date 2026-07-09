<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tb_testimoni', function (Blueprint $table) {
            $table->id('id_testimoni');

            // Merujuk ke nota pesanan (tb_penjualan.id_penjualan berupa VARCHAR, bukan angka)
            $table->string('id_penjualan', 20);
            $table->foreign('id_penjualan')->references('id_penjualan')->on('tb_penjualan')->onDelete('cascade');

            $table->string('nama');
            $table->unsignedTinyInteger('rating'); // 1-5
            $table->text('komentar');

            // pending = baru masuk, nunggu ditinjau admin
            // approved = disetujui, tampil di halaman katalog customer
            // rejected = ditolak, tidak akan ditampilkan
            $table->enum('status', ['Pending', 'Approved', 'Rejected'])->default('Pending');

            $table->timestamps();

            // Satu nota pesanan cuma boleh dikasih 1 ulasan
            $table->unique('id_penjualan');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tb_testimoni');
    }
};
