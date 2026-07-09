<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tb_penjualan', function (Blueprint $table) {
            // Primary Key berupa kode nota VARCHAR(20)
            $table->string('id_penjualan', 20)->primary();

            $table->date('tanggal_transaksi');
            $table->string('nama_pelanggan');
            $table->string('no_hp');

            $table->enum('jenis_pembelian', ['Online', 'Offline']);
            $table->enum('status', ['Pending', 'Diproses', 'Selesai', 'Batal']);

            $table->text('alamat');

            // Total harga transaksi (jumlah x harga_satuan varietas saat pesan)
            $table->integer('total_harga')->nullable();

            // Nominal DP yang wajib dibayar di muka (30% dari total_harga)
            $table->integer('nominal_dp')->nullable();

            // Path file bukti transfer DP yang diupload customer (disk 'public')
            $table->string('bukti_transfer')->nullable();

            $table->foreignId('id_staf')->nullable()->constrained('tb_staf', 'id_staf')->onDelete('cascade');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_penjualan');
    }
};
