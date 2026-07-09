<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Artikel extends Model
{
    use HasFactory;

    protected $table = 'tb_artikel';
    protected $primaryKey = 'id_artikel';

    protected $fillable = [
        'judul',
        'slug',
        'kategori',
        'gambar',
        'ringkasan',
        'konten',
        'status',
        'id_staf',
    ];

    public function penulis()
    {
        return $this->belongsTo(Staf::class, 'id_staf', 'id_staf');
    }
}
