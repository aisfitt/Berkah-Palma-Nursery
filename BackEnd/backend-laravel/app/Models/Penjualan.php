<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Penjualan extends Model
{
    protected $table = 'tb_penjualan';

    protected $primaryKey = 'id_penjualan';
    public $incrementing = false;
    protected $keyType = 'string';

    public function testimoni()
    {
        return $this->hasOne(Testimoni::class, 'id_penjualan', 'id_penjualan');
    }
}
