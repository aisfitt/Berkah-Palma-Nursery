<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    // GET /api/faq — dipakai halaman ADMIN (semua data, termasuk yang nonaktif)
    public function index()
    {
        try {
            $faq = Faq::orderBy('urutan')->get();

            return response()->json([
                'success' => true,
                'data' => $faq
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/faq-publik — dipakai halaman CUSTOMER, cuma yang status aktif
    public function publik()
    {
        try {
            $faq = Faq::where('status', true)
                ->orderBy('urutan')
                ->get(['id_faq', 'pertanyaan', 'jawaban']);

            return response()->json($faq);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/faq
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'pertanyaan' => 'required|string|max:255',
                'jawaban' => 'required|string',
                'urutan' => 'nullable|integer',
                'status' => 'nullable|boolean',
            ]);

            $validated['urutan'] = $request->input('urutan') ?? ((int) Faq::max('urutan') + 1);
            $validated['status'] = $request->input('status') ?? true;

            $faq = Faq::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'FAQ berhasil ditambahkan',
                'data' => $faq,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid.',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            // Pesan asli SQL/error ditaruh di sini biar kelihatan penyebabnya
            // dari console, bukan cuma "500 Internal Server Error" doang.
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan FAQ: ' . $e->getMessage(),
            ], 500);
        }
    }

    // PUT /api/faq/{id}
    public function update(Request $request, $id)
    {
        try {
            $faq = Faq::findOrFail($id);

            $validated = $request->validate([
                'pertanyaan' => 'required|string|max:255',
                'jawaban' => 'required|string',
                'urutan' => 'nullable|integer',
                'status' => 'nullable|boolean',
            ]);

            $faq->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'FAQ berhasil diperbarui',
                'data' => $faq,
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid.',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui FAQ: ' . $e->getMessage(),
            ], 500);
        }
    }

    // PATCH /api/faq/toggle/{id}
    public function toggleStatus($id)
    {
        try {
            $faq = Faq::findOrFail($id);
            $faq->status = !$faq->status;
            $faq->save();

            return response()->json([
                'success' => true,
                'data' => $faq,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE /api/faq/{id}
    public function destroy($id)
    {
        try {
            $faq = Faq::findOrFail($id);
            $faq->delete();

            return response()->json([
                'success' => true,
                'message' => 'FAQ berhasil dihapus',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
}
