<?php

namespace App\Http\Controllers;

use App\Models\Staf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StafController extends Controller
{
    private const PALET_WARNA = ['bg-emerald-600', 'bg-blue-600', 'bg-amber-500', 'bg-teal-600', 'bg-indigo-600'];

    // Ubah 1 baris data staf jadi bentuk yang dipakai React (id, name, initials, color, dst)
    private function formatStaf(Staf $staf)
    {
        $namaStaf = $staf->nama_staf ?? '';
        $words = array_values(array_filter(explode(' ', trim($namaStaf))));

        $initials = count($words) >= 2
            ? strtoupper(substr($words[0], 0, 1) . substr($words[1], 0, 1))
            : strtoupper(substr($namaStaf, 0, 2));

        $warnaIndex = $staf->id_staf % count(self::PALET_WARNA);

        return [
            'id' => $staf->id_staf,
            'name' => $staf->nama_staf,
            'username' => $staf->username,
            'email' => $staf->email,
            'role' => $staf->role,
            'status' => (bool) $staf->status,
            'initials' => $initials ?: 'ST',
            'color' => self::PALET_WARNA[$warnaIndex] . ' text-white',
        ];
    }

    public function index()
    {
        try {
            $staf = Staf::latest()->get()->map(fn ($s) => $this->formatStaf($s));
            return response()->json($staf, 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal mengambil data', 'error' => $e->getMessage()], 500);
        }
    }

    // Ambil satu data staf berdasarkan ID (untuk mengisi form edit)
    public function show($id)
    {
        try {
            $staf = Staf::find($id);
            if (!$staf) {
                return response()->json(['message' => 'Data staf tidak ditemukan!'], 404);
            }

            return response()->json([
                'data' => [
                    'id' => $staf->id_staf,
                    'nama_staf' => $staf->nama_staf,
                    'username' => $staf->username,
                    'email' => $staf->email,
                    'role' => $staf->role,
                    'status' => (bool) $staf->status,
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal mengambil data', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_staf' => 'required|string|max:100',
            'username' => 'required|string|max:50|unique:tb_staf,username',
            'email' => 'required|email|unique:tb_staf,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:Admin,Karyawan',
            'status' => 'nullable|boolean',
        ]);

        try {
            $staf = Staf::create([
                'nama_staf' => $validated['nama_staf'],
                'username' => $validated['username'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
                'status' => $validated['status'] ?? true,
            ]);

            return response()->json([
                'message' => 'Staf baru berhasil ditambahkan!',
                'data' => $this->formatStaf($staf)
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal menambah staf', 'error' => $e->getMessage()], 500);
        }
    }

    // Perbarui data staf yang sudah ada. Password bersifat opsional:
    // kalau dikosongkan di form edit, password lama tetap dipakai.
    public function update(Request $request, $id)
    {
        $staf = Staf::find($id);
        if (!$staf) {
            return response()->json(['message' => 'Data staf tidak ditemukan!'], 404);
        }

        $validated = $request->validate([
            'nama_staf' => 'required|string|max:100',
            'username' => 'required|string|max:50|unique:tb_staf,username,' . $id . ',id_staf',
            'email' => 'required|email|unique:tb_staf,email,' . $id . ',id_staf',
            'password' => 'nullable|string|min:6',
            'role' => 'required|in:Admin,Karyawan',
            'status' => 'nullable|boolean',
        ]);

        try {
            $staf->nama_staf = $validated['nama_staf'];
            $staf->username = $validated['username'];
            $staf->email = $validated['email'];
            $staf->role = $validated['role'];

            if (array_key_exists('status', $validated) && $validated['status'] !== null) {
                $staf->status = $validated['status'];
            }

            if (!empty($validated['password'])) {
                $staf->password = Hash::make($validated['password']);
            }

            $staf->save();

            return response()->json([
                'message' => 'Data staf berhasil diperbarui!',
                'data' => $this->formatStaf($staf)
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal memperbarui staf', 'error' => $e->getMessage()], 500);
        }
    }

    public function toggleStatus($id)
    {
        try {
            $staf = Staf::find($id);
            if (!$staf) {
                return response()->json(['message' => 'Data staf tidak ditemukan!'], 404);
            }
            $staf->status = !$staf->status;
            $staf->save();
            return response()->json(['message' => 'Status staf berhasil diperbarui', 'data' => $this->formatStaf($staf)], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal mengubah status', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $staf = Staf::find($id);
            if (!$staf) {
                return response()->json(['message' => 'Data staf tidak ditemukan!'], 404);
            }
            $staf->delete();
            return response()->json(['message' => 'Akun staf berhasil dihapus permanen!'], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal menghapus data', 'error' => $e->getMessage()], 500);
        }
    }
}
