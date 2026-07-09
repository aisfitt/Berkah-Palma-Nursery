<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tb_artikel', function (Blueprint $table) {
            $table->id('id_artikel');
            $table->string('judul');
            $table->string('slug')->unique(); // buat URL /artikel/{slug}, di-generate otomatis dari judul
            $table->string('kategori')->nullable(); // contoh: "Perawatan", "Panen", "Tips Budidaya"
            $table->string('gambar')->nullable(); // path foto sampul, sama polanya kayak foto di tb_varietas_bibit
            $table->string('ringkasan')->nullable(); // cuplikan singkat yang tampil di kartu katalog
            $table->longText('konten'); // isi lengkap artikel
            $table->enum('status', ['Draft', 'Published'])->default('Draft');
            $table->foreignId('id_staf')->nullable()->constrained('tb_staf', 'id_staf')->onDelete('set null'); // penulis
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tb_artikel');
    }
};
