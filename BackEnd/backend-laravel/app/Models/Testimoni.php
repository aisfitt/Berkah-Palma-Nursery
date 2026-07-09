<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Testimoni extends Model
{
    use HasFactory;

    protected $table = 'tb_testimoni';
    protected $primaryKey = 'id_testimoni';

    protected $fillable = [
        'id_penjualan',
        'nama',
        'rating',
        'komentar',
        'status',
    ];

    public function penjualan()
    {
        return $this->belongsTo(Penjualan::class, 'id_penjualan', 'id_penjualan');
    }
}
