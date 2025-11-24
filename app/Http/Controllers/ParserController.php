<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use OpenAI\Laravel\Facades\OpenAI;

class ParserController extends Controller
{
    /**
     * Extract data from WhatsApp chat text using OpenAI
     */
    public function extractData(Request $request)
    {
        $request->validate([
            'text' => 'required|string',
        ]);

        try {
            $chatText = $request->input('text');

            // Enhanced prompt for better extraction with noisy data
            $systemPrompt = "You are an expert data extraction assistant for CleanBandung cleaning service. " .
                          "Your task is to extract ONLY the customer order information from WhatsApp chat messages. " .
                          "IGNORE all marketing text, greetings, payment instructions, bank details, emojis, and other irrelevant content. " .
                          "Focus ONLY on the structured customer data fields.";

            $userPrompt = "Extract the following fields from this WhatsApp message and return ONLY valid JSON:\n\n" .
                         "REQUIRED FIELDS:\n" .
                         "- customer_name: Extract from 'Nama' field\n" .
                         "- address: Extract from 'Alamat detail' field\n" .
                         "- booking_date: Extract from 'Hari tanggal' field and convert to YYYY-MM-DD format (e.g., 'Jumat, 12 September 2025' becomes '2025-09-12')\n" .
                         "- start_time: Extract from 'Jam pesanan' field. If it says 'Menyesuaikan' or similar, use '09:00' as default. Format: HH:MM\n" .
                         "- end_time: Extract end time from 'Jam pesanan' if specified (e.g., '09:00 - 12:00'). If not specified or says 'Menyesuaikan', leave as null. Format: HH:MM\n" .
                         "- duration: Extract from 'Durasi' field\n" .
                         "- package_type: Extract from 'Paket clean' field\n" .
                         "- moving_service_note: Extract from 'Jasa pindahan' field. If empty or contains only ':' or '-', set to null\n\n" .
                         "INSTRUCTIONS:\n" .
                         "- Ignore all text before and after the customer data section\n" .
                         "- Remove all emojis from extracted values\n" .
                         "- Trim whitespace from all values\n" .
                         "- Return null for optional fields if not found or empty\n\n" .
                         "WhatsApp message:\n---\n" .
                         $chatText . "\n---";

            // Call OpenAI API with model from config
            // Note: Some models may not support response_format, so we remove it and parse JSON manually
            $result = OpenAI::chat()->create([
                'model' => config('openai.default_model'),
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => $systemPrompt
                    ],
                    [
                        'role' => 'user',
                        'content' => $userPrompt
                    ],
                ],
                // Removed response_format to support more models
                'temperature' => 0.1,
            ]);

            // Get the response content
            $content = $result->choices[0]->message->content;
            
            // Try to extract JSON from the response (in case model returns text with JSON)
            if (preg_match('/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/s', $content, $matches)) {
                $jsonString = $matches[0];
                $extractedData = json_decode($jsonString, true);
            } else {
                $extractedData = json_decode($content, true);
            }

            if (!$extractedData || !is_array($extractedData)) {
                return response()->json([
                    'success' => false,
                    'error' => 'AI response is not valid JSON',
                    'debug' => config('app.debug') ? ['raw_response' => $content] : null,
                ], 422);
            }

            // Post-processing: Handle 'Menyesuaikan' or invalid time
            if (isset($extractedData['start_time'])) {
                $startTime = strtolower($extractedData['start_time']);
                if (strpos($startTime, 'menyesuaikan') !== false || 
                    strpos($startTime, 'sesuai') !== false ||
                    !preg_match('/^\d{2}:\d{2}$/', $extractedData['start_time'])) {
                    $extractedData['start_time'] = '09:00';
                }
            }

            // Validate that we got the expected fields
            $requiredFields = ['customer_name', 'address', 'booking_date', 'start_time', 'duration', 'package_type'];
            foreach ($requiredFields as $field) {
                if (!isset($extractedData[$field]) || empty($extractedData[$field])) {
                    return response()->json([
                        'success' => false,
                        'error' => "Failed to extract field: {$field}",
                        'debug' => config('app.debug') ? $extractedData : null,
                    ], 422);
                }
            }

            return response()->json([
                'success' => true,
                'data' => $extractedData,
            ]);

        } catch (\Exception $e) {
            Log::error('OpenAI parsing error: ' . $e->getMessage(), [
                'exception' => get_class($e),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'error' => 'Failed to parse chat text. Please check the format and try again.',
                'debug' => config('app.debug') ? [
                    'message' => $e->getMessage(),
                    'exception' => get_class($e),
                    'line' => $e->getLine(),
                ] : null,
            ], 500);
        }
    }
}
