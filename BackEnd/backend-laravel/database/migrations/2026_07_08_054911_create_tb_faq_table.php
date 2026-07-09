<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tb_faq', function (Blueprint $table) {
            $table->id('id_faq'); // primary key eksplisit bernama id_faq
            $table->string('pertanyaan');
            $table->text('jawaban');
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tb_faq');
    }
};
