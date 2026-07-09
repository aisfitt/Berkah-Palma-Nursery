<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\StafController;
use App\Http\Controllers\Api\FaqController;

use App\Http\Controllers\API\VarietasBibitController;
use App\Http\Controllers\API\ManajemenBibitController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\Api\PenjualanController;
use App\Http\Controllers\Api\ArtikelController;
use App\Http\Controllers\Api\TestimoniController;

Route::post('/login', [AuthController::class, 'login']);

Route::get('/varietas-bibit', [VarietasBibitController::class, 'index']);
Route::get('/varietas', [VarietasBibitController::class, 'catalog']);

// Artikel — publik (guest) di atas, khusus admin (semua status) di bawah
Route::get('/artikel', [ArtikelController::class, 'index']);
Route::get('/artikel/{slug}', [ArtikelController::class, 'show']);
Route::get('/artikel-admin', [ArtikelController::class, 'adminIndex']);
Route::post('/artikel-admin', [ArtikelController::class, 'store']);
Route::put('/artikel-admin/{id}', [ArtikelController::class, 'update']); // method spoofing (_method=PUT) butuh route PUT asli
Route::delete('/artikel-admin/{id}', [ArtikelController::class, 'destroy']);

// FAQ — publik (guest, cuma yang aktif) di atas, khusus admin (CRUD penuh) di bawah
Route::get('/faq-publik', [FaqController::class, 'publik']);
Route::get('/faq', [FaqController::class, 'index']);
Route::post('/faq', [FaqController::class, 'store']);
Route::put('/faq/{id}', [FaqController::class, 'update']);
Route::delete('/faq/{id}', [FaqController::class, 'destroy']);
Route::patch('/faq/toggle/{id}', [FaqController::class, 'toggleStatus']);

// Testimoni — publik (katalog customer) & alur cek-pesanan/submit ulasan
Route::get('/testimoni', [TestimoniController::class, 'index']);
Route::post('/testimoni/cek-pesanan', [TestimoniController::class, 'cekPesanan']);
Route::post('/testimoni', [TestimoniController::class, 'store']);

// Testimoni — khusus admin (moderasi)
Route::get('/testimoni-admin', [TestimoniController::class, 'adminIndex']);
Route::patch('/testimoni-admin/{id}/approve', [TestimoniController::class, 'approve']);
Route::patch('/testimoni-admin/{id}/reject', [TestimoniController::class, 'reject']);
Route::delete('/testimoni-admin/{id}', [TestimoniController::class, 'destroy']);


Route::get('/bibit', [ManajemenBibitController::class, 'index']);
Route::post('/bibit', [ManajemenBibitController::class, 'storeNewVarietas']);
Route::put('/bibit/{id}', [ManajemenBibitController::class, 'update']);
Route::delete('/bibit/{id}', [ManajemenBibitController::class, 'destroy']);
Route::post('/bibit/tambah-stok', [ManajemenBibitController::class, 'tambahStokFisik']);

Route::get('/bibit/opsi-varietas', [ManajemenBibitController::class, 'index']);
Route::post('/bibit/lapor-afkir', [ManajemenBibitController::class, 'laporAfkir']);


Route::get('/staf', [StafController::class, 'index']);
Route::post('/staf', [StafController::class, 'store']);
Route::put('/staf/{id}', [StafController::class, 'update']);
Route::delete('/staf/{id}', [StafController::class, 'destroy']);
Route::patch('/staf/toggle/{id}', [StafController::class, 'toggleStatus']);
Route::get('/staf/{id}', [StafController::class, 'show']);

// Penjualan/Pesanan — /penjualan/{id} (detail) diletakkan SETELAH /pesanan (create)
// supaya "pesanan" nggak ketangkep sebagai {id}.
Route::get('/penjualan', [PenjualanController::class, 'index']);
Route::get('/penjualan/{id}', [PenjualanController::class, 'show']);
Route::post('/pesanan', [PenjualanController::class, 'store']);
Route::put('/penjualan/{id}/status', [PenjualanController::class, 'updateStatus']);

Route::get('/dashboard', [DashboardController::class, 'index']);
