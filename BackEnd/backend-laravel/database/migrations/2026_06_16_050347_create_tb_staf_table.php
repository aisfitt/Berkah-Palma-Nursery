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
        Schema::create('tb_staf', function (Blueprint $table) {
            $table->id('id_staf'); // Primary Key (Auto Increment)
            $table->string('nama_staf', 100);
            $table->string('username', 50)->unique(); // unique tetap dipertahankan, wajib buat login
            $table->string('email')->unique(); // tambahan di luar dokumen, dipakai buat login alternatif & notifikasi
            $table->string('password'); // lihat catatan panjang kolom di bawah
            $table->enum('role', ['Admin', 'Karyawan']);
            $table->boolean('status')->default(true); // tambahan di luar dokumen, buat nonaktifkan akun tanpa hapus
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_staf');
    }
};
