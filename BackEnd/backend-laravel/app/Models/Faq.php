<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Faq extends Model
{
    protected $table = 'tb_faq';
    protected $primaryKey = 'id_faq';

    protected $fillable = [
        'pertanyaan',
        'jawaban',
        'urutan',
        'status',
    ];

    // Tambahkan casts agar status selalu dianggap true/false (bukan 1/0 string)
    protected $casts = [
        'status' => 'boolean',
        'urutan' => 'integer',
    ];
}
