<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Artikel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ArtikelController extends Controller
{
    /**
     * GET /api/artikel
     * Publik (guest) — cuma artikel yang statusnya "Published", buat kartu di katalog.
     */
    public function index()
    {
        $artikel = Artikel::where('status', 'Published')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn ($a) => $this->formatKartu($a));

        return response()->json($artikel);
    }

    /**
     * GET /api/artikel/{slug}
     * Publik (guest) — detail 1 artikel buat halaman "baca selengkapnya".
     * Artikel berstatus Draft sengaja disembunyikan (404) dari publik.
     */
    public function show($slug)
    {
        $artikel = Artikel::where('slug', $slug)->where('status', 'Published')->first();

        if (!$artikel) {
            return response()->json(['success' => false, 'message' => 'Artikel tidak ditemukan'], 404);
        }

        return response()->json([
            'id' => $artikel->id_artikel,
            'judul' => $artikel->judul,
            'slug' => $artikel->slug,
            'kategori' => $artikel->kategori,
            'gambar' => $artikel->gambar ? asset('storage/' . $artikel->gambar) : null,
            'konten' => $artikel->konten,
            'tanggal' => $artikel->created_at->translatedFormat('d F Y'),
            'penulis' => $artikel->penulis->nama_staf ?? 'Admin Berkah Palma',
        ]);
    }

    /**
     * GET /api/artikel-admin
     * Khusus admin — nampilin SEMUA artikel (Draft + Published) buat panel Manajemen Artikel.
     */
    public function adminIndex()
    {
        $artikel = Artikel::with('penulis')->orderByDesc('created_at')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar artikel berhasil diambil',
            'data' => $artikel,
        ]);
    }

    /**
     * POST /api/artikel-admin
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'kategori' => 'nullable|string|max:100',
            'ringkasan' => 'nullable|string|max:255',
            'konten' => 'required|string',
            'status' => 'required|in:Draft,Published',
            'gambar' => 'nullable|image|max:2048',
            'id_staf' => 'nullable|exists:tb_staf,id_staf',
        ]);

        try {
            $pathGambar = null;
            if ($request->hasFile('gambar')) {
                $pathGambar = $request->file('gambar')->store('artikel', 'public');
            }

            $artikel = Artikel::create([
                'judul' => $validated['judul'],
                'slug' => $this->buatSlugUnik($validated['judul']),
                'kategori' => $validated['kategori'] ?? null,
                'ringkasan' => $validated['ringkasan'] ?? Str::limit(strip_tags($validated['konten']), 150),
                'konten' => $validated['konten'],
                'status' => $validated['status'],
                'gambar' => $pathGambar,
                'id_staf' => $validated['id_staf'] ?? null,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Artikel berhasil ditambahkan!',
                'data' => $artikel,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan artikel',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/artikel-admin/{id} (dikirim dengan _method=PUT dari frontend,
     * sama polanya kayak update varietas — biar file gambar baru ikut kebawa)
     */
    public function update(Request $request, $id)
    {
        $artikel = Artikel::find($id);

        if (!$artikel) {
            return response()->json(['success' => false, 'message' => 'Artikel tidak ditemukan'], 404);
        }

        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'kategori' => 'nullable|string|max:100',
            'ringkasan' => 'nullable|string|max:255',
            'konten' => 'required|string',
            'status' => 'required|in:Draft,Published',
            'gambar' => 'nullable|image|max:2048',
        ]);

        $dataUpdate = [
            'judul' => $validated['judul'],
            'kategori' => $validated['kategori'] ?? null,
            'ringkasan' => $validated['ringkasan'] ?? Str::limit(strip_tags($validated['konten']), 150),
            'konten' => $validated['konten'],
            'status' => $validated['status'],
        ];

        // Judul berubah -> slug ikut di-generate ulang (tetap unik, kecuali ke dirinya sendiri)
        if ($validated['judul'] !== $artikel->judul) {
            $dataUpdate['slug'] = $this->buatSlugUnik($validated['judul'], $artikel->id_artikel);
        }

        if ($request->hasFile('gambar')) {
            if ($artikel->gambar) {
                Storage::disk('public')->delete($artikel->gambar);
            }
            $dataUpdate['gambar'] = $request->file('gambar')->store('artikel', 'public');
        }

        $artikel->update($dataUpdate);

        return response()->json([
            'success' => true,
            'message' => 'Artikel berhasil diperbarui',
            'data' => $artikel,
        ]);
    }

    /**
     * DELETE /api/artikel-admin/{id}
     */
    public function destroy($id)
    {
        $artikel = Artikel::find($id);

        if (!$artikel) {
            return response()->json(['success' => false, 'message' => 'Artikel tidak ditemukan'], 404);
        }

        if ($artikel->gambar) {
            Storage::disk('public')->delete($artikel->gambar);
        }

        $artikel->delete();

        return response()->json(['success' => true, 'message' => 'Artikel berhasil dihapus']);
    }

    /**
     * Bentuk data ringkas buat kartu di halaman katalog publik.
     */
    private function formatKartu(Artikel $a): array
    {
        return [
            'id' => $a->id_artikel,
            'judul' => $a->judul,
            'slug' => $a->slug,
            'kategori' => $a->kategori,
            'img' => $a->gambar ? asset('storage/' . $a->gambar) : null,
            'ringkasan' => $a->ringkasan,
            'tanggal' => $a->created_at->translatedFormat('d M Y'),
        ];
    }

    /**
     * Generate slug dari judul, dan pastikan unik (nambahin -2, -3, dst kalau ada tabrakan).
     */
    private function buatSlugUnik(string $judul, $idDikecualikan = null): string
    {
        $slugDasar = Str::slug($judul);
        $slug = $slugDasar;
        $urutan = 2;

        while (
            Artikel::where('slug', $slug)
                ->when($idDikecualikan, fn ($q) => $q->where('id_artikel', '!=', $idDikecualikan))
                ->exists()
        ) {
            $slug = $slugDasar . '-' . $urutan;
            $urutan++;
        }

        return $slug;
    }
}
