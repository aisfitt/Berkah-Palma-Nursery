<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mutasi extends Model
{
    protected $table = 'tb_mutasi';
    protected $primaryKey = 'id_afkir';

    protected $fillable = [
        'jumlah_afkir',
        'keterangan',
        'tanggal_afkir',
        'id_varietas',
        'id_staf'
    ];
}
